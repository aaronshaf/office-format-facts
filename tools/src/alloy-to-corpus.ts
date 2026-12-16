import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPdf } from "./lib/pdf.js";
import { writeDeterministicPkg, writeOdfPkg } from "./lib/pkg.js";
import { cmpAscii } from "./lib/schema.js";
import { parseXml, type XmlElement } from "./lib/xml.js";
import { writeZip, type ZipWriteEntry } from "./lib/zip.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const ALLOY_DIR = join(ROOT, "formal", "alloy");
const OUT_DIR = join(ROOT, "corpus", "docx");
const ODT_OUT_DIR = join(ROOT, "corpus", "odt");
const XLSX_OUT_DIR = join(ROOT, "corpus", "xlsx");
const PPTX_OUT_DIR = join(ROOT, "corpus", "pptx");
const PDF_OUT_DIR = join(ROOT, "corpus", "pdf");
const CACHE_DIR = join(ROOT, "tools", ".cache");
const JAR = join(CACHE_DIR, "org.alloytools.alloy.dist-6.2.0.jar");

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;

const CORE_PROPS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>alloy corpus fixture</dc:title>
</cp:coreProperties>`;

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>`;

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

const DOC_RELS_DEFAULT = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

const ALLOY_URL =
  "https://repo1.maven.org/maven2/org/alloytools/org.alloytools.alloy.dist/6.2.0/org.alloytools.alloy.dist-6.2.0.jar";

function writeDocx(
  outPath: string,
  documentXml: string,
  opts: {
    rootRels?: string;
    docRels?: string;
    extraParts?: Record<string, string | Uint8Array>;
    contentTypes?: string;
  } = {}
): string {
  const parts: Record<string, string | Uint8Array> = {
    "[Content_Types].xml": opts.contentTypes ?? CONTENT_TYPES,
    "_rels/.rels": opts.rootRels ?? ROOT_RELS,
    "docProps/core.xml": CORE_PROPS,
    "word/_rels/document.xml.rels": opts.docRels ?? DOC_RELS_DEFAULT,
    "word/document.xml": documentXml,
    "word/styles.xml": STYLES,
    ...(opts.extraParts ?? {}),
  };
  writeDeterministicPkg(outPath, parts, [1980, 1, 1, 0, 0, 0]);
  return outPath;
}

class Instance {
  atoms = new Map<string, string[]>();
  fields = new Map<string, string[][]>();

  constructor(root: XmlElement) {
    const inst = root.find("instance");
    if (!inst) throw new Error("no <instance> in Alloy XML solution");
    for (const sig of inst.findall("sig")) {
      const label = (sig.get("label") ?? "").split("/").pop() ?? "";
      this.atoms.set(
        label,
        sig.findall("atom").map((a) => a.get("label"))
      );
    }
    for (const fld of inst.findall("field")) {
      const lbl = fld.get("label");
      const list = this.fields.get(lbl) ?? [];
      for (const tup of fld.findall("tuple")) {
        list.push(tup.findall("atom").map((a) => a.get("label")));
      }
      this.fields.set(lbl, list);
    }
  }

  lookup(field: string, atom: string): string {
    const vals = (this.fields.get(field) ?? []).filter((t) => t.length >= 2 && t[0] === atom).map((t) => t[1]);
    if (vals.length !== 1) {
      throw new Error(`expected exactly one ${field} for ${atom}, got ${JSON.stringify(vals)}`);
    }
    return vals[0];
  }
}

function base(atom: string): string {
  const idx = atom.indexOf("$");
  return idx >= 0 ? atom.slice(0, idx) : atom;
}

async function ensureJar(): Promise<void> {
  if (existsSync(JAR)) return;
  mkdirSync(CACHE_DIR, { recursive: true });
  console.log(`downloading Alloy 6.2.0 from Maven Central -> ${JAR}`);
  const resp = await fetch(ALLOY_URL, { signal: AbortSignal.timeout(180_000) });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} downloading Alloy jar`);
  const tmp = `${JAR}.tmp`;
  writeFileSync(tmp, Buffer.from(new Uint8Array(await resp.arrayBuffer())));
  renameSync(tmp, JAR);
}

async function runAlloy(als: string, command: string): Promise<Instance> {
  await ensureJar();
  const stem = als.replace(/\.als$/, "");
  const outDir = join(CACHE_DIR, "alloy-xml", stem);
  const proc = spawnSync(
    "java",
    ["-jar", JAR, "exec", "-q", "-f", "-t", "xml", "-c", command, "-o", outDir, join(ALLOY_DIR, als)],
    { cwd: ALLOY_DIR, stdio: "ignore", timeout: 120_000 }
  );
  if (proc.error || proc.status !== 0) {
    throw new Error(`Alloy failed on ${als} (${command}): ${proc.error?.message ?? `exit ${proc.status}`}`);
  }
  const receipt = JSON.parse(readFileSync(join(outDir, "receipt.json"), "utf8")) as {
    commands?: Record<string, { solution?: Array<{ instances?: unknown }> }>;
  };
  const sol = receipt.commands?.[command]?.solution ?? [];
  if (!sol.some((x) => x && typeof x === "object" && Boolean(x.instances))) {
    throw new Error(`${command} in ${als} is UNSAT`);
  }
  const xmlPath = join(outDir, `${command}-solution-0.xml`);
  return new Instance(parseXml(readFileSync(xmlPath, "utf8")));
}

const REL_TARGETS: Record<string, [string, string]> = {
  WordMain: ["http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument", "word/document.xml"],
  OtherPart: ["http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties", "docProps/core.xml"],
};

function docBodyPlain(text: string): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p><w:sectPr/></w:body>
</w:document>`;
}

function buildDupRelidsFromInstance(inst: Instance): string {
  const rels: Array<[string, string, string]> = [];
  for (const atom of [...(inst.atoms.get("Relationship") ?? [])].sort(cmpAscii)) {
    const rid = `rId${inst.lookup("relId", atom)}`;
    const [typ, target] = REL_TARGETS[base(inst.lookup("target", atom))];
    rels.push([rid, typ, target]);
  }
  const ids = rels.map((r) => r[0]);
  if (ids.length < 2 || ids.length === new Set(ids).size) {
    throw new Error(`instance has no duplicate relationship id: ${JSON.stringify(ids)}`);
  }
  const lines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    ...rels.map(([rid, typ, target]) => `  <Relationship Id="${rid}" Type="${typ}" Target="${target}"/>`),
    "</Relationships>",
  ];
  return writeDocx(join(OUT_DIR, "alloy-dup-relids.docx"), docBodyPlain("duplicate relationship ids"), {
    rootRels: lines.join("\n"),
  });
}

function buildLonelyBookmarkFromInstance(inst: Instance): string {
  const markers: Array<[number, string, string]> = [];
  for (const atom of inst.atoms.get("Marker") ?? []) {
    markers.push([
      parseInt(inst.lookup("pos", atom), 10),
      base(inst.lookup("kind", atom)),
      base(inst.lookup("name", atom)),
    ]);
  }
  markers.sort((a, b) => a[0] - b[0] || Number(a[1] !== "Start") - Number(b[1] !== "Start") || cmpAscii(a[2], b[2]));
  const starts = new Set(markers.filter((m) => m[1] === "Start").map((m) => m[2]));
  const ends = new Set(markers.filter((m) => m[1] === "End").map((m) => m[2]));
  const unclosed = Array.from(starts).filter((s) => !ends.has(s));
  if (unclosed.length === 0) throw new Error(`instance has no Start without matching End: ${JSON.stringify(markers)}`);
  const parts = markers.map(([, kind, name]) => {
    const bid = parseInt(name.replace(/\D+/g, ""), 10);
    return kind === "Start" ? `<w:bookmarkStart w:id="${bid}" w:name="${name}"/>` : `<w:bookmarkEnd w:id="${bid}"/>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p>
    ${parts.join("")}
    <w:r><w:t>unclosed bookmark</w:t></w:r>
  </w:p><w:sectPr/></w:body>
</w:document>`;
  return writeDocx(join(OUT_DIR, "alloy-lonely-bookmark.docx"), body);
}

const HEADER_PARTS: Record<string, string> = {
  Header1: "header1.xml",
  Header2: "header2.xml",
};

function buildMissingHeaderTargetFromInstance(inst: Instance): string {
  const present = new Set((inst.fields.get("parts") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1])));
  const refs: Array<[string, string]> = [];
  for (const atom of [...(inst.atoms.get("HeaderRef") ?? [])].sort(cmpAscii)) {
    refs.push([base(inst.lookup("slot", atom)).toLowerCase(), base(inst.lookup("target", atom))]);
  }
  if (!refs.some(([, target]) => !present.has(target))) {
    throw new Error(`instance has no missing header target: refs=${JSON.stringify(refs)}`);
  }
  const relLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
  ];
  const sectLines: string[] = [];
  let hasFirst = false;
  refs.forEach(([slot, target], idx) => {
    const rid = `rId${idx + 2}`;
    const part = HEADER_PARTS[target];
    relLines.push(
      `  <Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="${part}"/>`
    );
    sectLines.push(`<w:headerReference w:type="${slot}" r:id="${rid}"/>`);
    if (slot === "first") hasFirst = true;
  });
  relLines.push("</Relationships>");
  if (hasFirst) sectLines.push("<w:titlePg/>");

  const extraParts: Record<string, string> = {};
  for (const target of Array.from(present).sort(cmpAscii)) {
    if (target in HEADER_PARTS) {
      const part = HEADER_PARTS[target];
      extraParts[`word/${part}`] =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
        `<w:p><w:r><w:t>${part}</w:t></w:r></w:p></w:hdr>`;
    }
  }
  const body =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    `  <w:body><w:p><w:r><w:t>missing header part target</w:t></w:r></w:p><w:sectPr>${sectLines.join("")}</w:sectPr></w:body>\n` +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-missing-header-target.docx"), body, {
    docRels: relLines.join("\n"),
    extraParts,
  });
}

const CONTENT_TYPES_FOOTNOTES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;

function buildDanglingFootnoteFromInstance(inst: Instance): string {
  const defAtoms = (inst.fields.get("defs") ?? []).filter((t) => t.length >= 2).map((t) => t[1]).sort(cmpAscii);
  const defs = defAtoms.map((atom): [number, string] => [
    parseInt(inst.lookup("noteId", atom), 10),
    base(inst.lookup("kind", atom)),
  ]);
  const defIds = new Set(defs.map((d) => d[0]));
  const refIds = [...(inst.atoms.get("FootnoteRef") ?? [])].sort(cmpAscii).map((a) => parseInt(inst.lookup("targetId", a), 10));
  if (!refIds.some((rid) => !defIds.has(rid))) {
    throw new Error(`instance has no dangling footnote id: refs=${JSON.stringify(refIds)}`);
  }
  const fnLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
    ...[...defs]
      .sort((a, b) => a[0] - b[0] || cmpAscii(a[1], b[1]))
      .map(([nid, kind]) =>
        kind === "Separator"
          ? `  <w:footnote w:type="separator" w:id="${nid}"><w:p><w:r><w:separator/></w:r></w:p></w:footnote>`
          : `  <w:footnote w:id="${nid}"><w:p><w:r><w:t>Note ${nid}</w:t></w:r></w:p></w:footnote>`
      ),
    "</w:footnotes>",
  ];
  const docRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n' +
    '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>\n' +
    "</Relationships>";
  const refsXml = refIds.map((rid) => `<w:r><w:footnoteReference w:id="${rid}"/></w:r>`).join("");
  const body =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    `  <w:body><w:p><w:r><w:t>dangling footnote reference</w:t></w:r>${refsXml}</w:p><w:sectPr/></w:body>\n` +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-dangling-footnote.docx"), body, {
    docRels,
    extraParts: { "word/footnotes.xml": fnLines.join("\n") },
    contentTypes: CONTENT_TYPES_FOOTNOTES,
  });
}

const CONTENT_TYPES_COMMENTS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;

function buildDanglingCommentFromInstance(inst: Instance): string {
  const defAtoms = (inst.fields.get("defs") ?? []).filter((t) => t.length >= 2).map((t) => t[1]).sort(cmpAscii);
  const defIds = defAtoms.map((a) => parseInt(inst.lookup("commentId", a), 10)).sort((a, b) => a - b);
  const defSet = new Set(defIds);
  const refIds = [...(inst.atoms.get("CommentRef") ?? [])].sort(cmpAscii).map((a) => parseInt(inst.lookup("targetId", a), 10));
  if (!refIds.some((rid) => !defSet.has(rid))) {
    throw new Error(`instance has no dangling comment id: refs=${JSON.stringify(refIds)}`);
  }
  const cmLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
    ...defIds.map((cid) => `  <w:comment w:id="${cid}" w:author="Reviewer"><w:p><w:r><w:t>Comment ${cid}</w:t></w:r></w:p></w:comment>`),
    "</w:comments>",
  ];
  const docRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n' +
    '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>\n' +
    "</Relationships>";
  const refsXml = refIds
    .map((rid) => `<w:commentRangeStart w:id="${rid}"/><w:commentRangeEnd w:id="${rid}"/><w:r><w:commentReference w:id="${rid}"/></w:r>`)
    .join("");
  const body =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    `  <w:body><w:p><w:r><w:t>dangling comment reference</w:t></w:r>${refsXml}</w:p><w:sectPr/></w:body>\n` +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-dangling-comment.docx"), body, {
    docRels,
    extraParts: { "word/comments.xml": cmLines.join("\n") },
    contentTypes: CONTENT_TYPES_COMMENTS,
  });
}

const CONTENT_TYPES_FONTTABLE = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;

const THEME_SLOTS: Record<string, string> = { MajorLatin: "majorHAnsi", MinorLatin: "minorHAnsi" };

function buildMissingThemeFromInstance(inst: Instance): string {
  const tp = inst.atoms.get("ThemePart") ?? [];
  if (tp.length > 0) throw new Error(`expected no ThemePart, got ${JSON.stringify(tp)}`);
  const declAtoms = (inst.fields.get("decls") ?? []).filter((t) => t.length >= 2).map((t) => t[1]).sort(cmpAscii);
  const fonts = Array.from(new Set(declAtoms.map((a) => base(inst.lookup("fname", a))))).sort(cmpAscii);
  const ftLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
    ...fonts.map((fn) => `  <w:font w:name="${fn}"/>`),
    "</w:fonts>",
  ];
  const runsXml = [...(inst.atoms.get("RunFontRef") ?? [])].sort(cmpAscii).map((atom) => {
    const tv = THEME_SLOTS[base(inst.lookup("slot", atom))];
    const fb = base(inst.lookup("fallback", atom));
    return `<w:r><w:rPr><w:rFonts w:asciiTheme="${tv}" w:ascii="${fb}"/></w:rPr><w:t xml:space="preserve">${tv} </w:t></w:r>`;
  });
  const docRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n' +
    '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>\n' +
    "</Relationships>";
  const body =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    `  <w:body><w:p>${runsXml.join("")}</w:p><w:sectPr/></w:body>\n` +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-missing-theme.docx"), body, {
    docRels,
    extraParts: { "word/fontTable.xml": ftLines.join("\n") },
    contentTypes: CONTENT_TYPES_FONTTABLE,
  });
}

function buildBadSstIndexFromInstance(inst: Instance): string {
  const defAtoms = (inst.fields.get("entries") ?? []).filter((t) => t.length >= 2).map((t) => t[1]).sort(cmpAscii);
  const defIndices = defAtoms.map((a) => parseInt(inst.lookup("idx", a), 10)).sort((a, b) => a - b);
  const defSet = new Set(defIndices);
  const cellIndices = [...(inst.atoms.get("StringCell") ?? [])].sort(cmpAscii).map((a) => parseInt(inst.lookup("sstIdx", a), 10));
  if (!cellIndices.some((ci) => !defSet.has(ci))) {
    throw new Error(`expected out-of-bounds sstIdx: cells=${JSON.stringify(cellIndices)}`);
  }
  const ct =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n' +
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\n' +
    '  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>\n' +
    "</Types>";
  const rootRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  const wbRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>\n' +
    "</Relationships>";
  const wb =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  const siXml = defIndices.map((i) => `<si><t>Str ${i}</t></si>`).join("");
  const sst =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${defIndices.length}" uniqueCount="${defIndices.length}">${siXml}</sst>`;
  const cellsXml = cellIndices.map((ci, idx) => `<c r="A${idx + 1}" t="s"><v>${ci}</v></c>`).join("");
  const sheet =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n' +
    `  <sheetData><row r="1">${cellsXml}</row></sheetData>\n` +
    "</worksheet>";
  const outPath = join(XLSX_OUT_DIR, "alloy-bad-sst-index.xlsx");
  writeDeterministicPkg(outPath, {
    "[Content_Types].xml": ct,
    "_rels/.rels": rootRels,
    "xl/_rels/workbook.xml.rels": wbRels,
    "xl/workbook.xml": wb,
    "xl/sharedStrings.xml": sst,
    "xl/worksheets/sheet1.xml": sheet,
  });
  return outPath;
}

const SLIDE_PARTS: Record<string, string> = { Slide1: "slide1.xml", Slide2: "slide2.xml", Slide3: "slide3.xml" };

function buildDanglingSlideFromInstance(inst: Instance): string {
  const present = new Set((inst.fields.get("parts") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1])));
  const entries: Array<[number, string]> = [...(inst.atoms.get("SlideIdEntry") ?? [])]
    .sort(cmpAscii)
    .map((atom) => [255 + parseInt(inst.lookup("slideId", atom), 10), base(inst.lookup("target", atom))]);
  if (!entries.some(([, t]) => !present.has(t))) {
    throw new Error(`expected dangling slide target: entries=${JSON.stringify(entries)}`);
  }
  const ctLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '  <Default Extension="xml" ContentType="application/xml"/>',
    '  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>',
  ];
  const presRels = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
  ];
  const sldIds: string[] = [];
  const pkg: Record<string, string> = {};
  entries.forEach(([sid, target], idx) => {
    const rid = `rId${idx + 1}`;
    const part = SLIDE_PARTS[target];
    presRels.push(
      `  <Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/${part}"/>`
    );
    sldIds.push(`<p:sldId id="${sid}" r:id="${rid}"/>`);
  });
  for (const target of Array.from(present).sort(cmpAscii)) {
    const part = SLIDE_PARTS[target];
    ctLines.push(
      `  <Override PartName="/ppt/slides/${part}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
    );
    pkg[`ppt/slides/${part}`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" ' +
      'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">\n' +
      '  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>\n' +
      "</p:sld>";
  }
  ctLines.push("</Types>");
  presRels.push("</Relationships>");
  pkg["[Content_Types].xml"] = ctLines.join("\n");
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/_rels/presentation.xml.rels"] = presRels.join("\n");
  pkg["ppt/presentation.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    `  <p:sldIdLst>${sldIds.join("")}</p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/>\n` +
    "</p:presentation>";
  const outPath = join(PPTX_OUT_DIR, "alloy-dangling-slide.pptx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

const CHART_PARTS: Record<string, string> = { Chart1: "chart1.xml", Chart2: "chart2.xml" };

function buildDanglingChartFromInstance(inst: Instance): string {
  const present = new Set((inst.fields.get("parts") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1])));
  const refs = [...(inst.atoms.get("ChartRef") ?? [])].sort(cmpAscii).map((atom) => ({
    ridNum: parseInt(inst.lookup("refId", atom), 10),
    target: base(inst.lookup("target", atom)),
  }));
  if (!refs.some((r) => !present.has(r.target))) {
    throw new Error(`expected dangling chart target: refs=${JSON.stringify(refs)}`);
  }
  const ctLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '  <Default Extension="xml" ContentType="application/xml"/>',
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>',
    '  <Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>',
  ];
  const drawRels = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
  ];
  const chartAnchors: string[] = [];
  refs.forEach((entry, idx) => {
    const rid = `rId${idx + 1}`;
    const part = CHART_PARTS[entry.target];
    drawRels.push(
      `  <Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/${part}"/>`
    );
    chartAnchors.push(
      `  <xdr:twoCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:row>0</xdr:row></xdr:from><xdr:to><xdr:col>4</xdr:col><xdr:row>8</xdr:row></xdr:to>` +
      `<xdr:graphicFrame><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart">` +
      `<c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="${rid}"/>` +
      `</a:graphicData></a:graphic></xdr:graphicFrame></xdr:twoCellAnchor>`
    );
  });
  drawRels.push("</Relationships>");
  const pkg: Record<string, string> = {};
  for (const target of Array.from(present).sort(cmpAscii)) {
    const part = CHART_PARTS[target];
    ctLines.push(
      `  <Override PartName="/xl/charts/${part}" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`
    );
    pkg[`xl/charts/${part}`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart><c:plotArea/></c:chart></c:chartSpace>';
  }
  ctLines.push("</Types>");
  pkg["[Content_Types].xml"] = ctLines.join("\n");
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  pkg["xl/_rels/workbook.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    "</Relationships>";
  pkg["xl/workbook.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  pkg["xl/worksheets/sheet1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheetData/><drawing r:id="rId1"/>\n' +
    "</worksheet>";
  pkg["xl/worksheets/_rels/sheet1.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>\n' +
    "</Relationships>";
  pkg["xl/drawings/drawing1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">\n' +
    `${chartAnchors.join("\n")}\n</xdr:wsDr>`;
  pkg["xl/drawings/_rels/drawing1.xml.rels"] = drawRels.join("\n");
  const outPath = join(XLSX_OUT_DIR, "alloy-dangling-chart.xlsx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildTraversalPartFromInstance(inst: Instance): string {
  const entries = [...(inst.atoms.get("ZipEntry") ?? [])].sort(cmpAscii).map((atom) => ({
    eid: parseInt(inst.lookup("entryId", atom), 10),
    kind: base(inst.lookup("kind", atom)),
  }));
  if (!entries.some((e) => e.kind === "TraversalPart")) {
    throw new Error(`expected TraversalPart entry: ${JSON.stringify(entries)}`);
  }
  const body =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    '  <w:body><w:p><w:r><w:t>zip traversal counterexample</w:t></w:r></w:p><w:sectPr/></w:body>\n' +
    "</w:document>";
  const docRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n' +
    '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/subDocument" Target="../../escape.xml"/>\n' +
    "</Relationships>";
  return writeDocx(join(OUT_DIR, "alloy-traversal-part.docx"), body, {
    docRels,
    extraParts: { "../escape.xml": "<escape/>" },
  });
}

function buildDupFallbackFromInstance(inst: Instance): string {
  const fbs = inst.atoms.get("Fallback") ?? [];
  if (fbs.length < 2) {
    throw new Error(`expected >=2 Fallback atoms in AlternateContent: ${JSON.stringify(fbs)}`);
  }
  const fbXml = [...fbs]
    .sort(cmpAscii)
    .map((_f, idx) => `<mc:Fallback><w:r><w:t>Fallback ${idx + 1}</w:t></w:r></mc:Fallback>`)
    .join("");
  const body =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
    'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" ' +
    'xmlns:ext99="urn:example:unsupported" mc:Ignorable="ext99">\n' +
    `  <w:body><w:p><mc:AlternateContent><mc:Choice Requires="ext99"><w:r><w:t>Choice</w:t></w:r></mc:Choice>${fbXml}</mc:AlternateContent></w:p><w:sectPr/></w:body>\n` +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-dup-fallback.docx"), body);
}

function buildDanglingSlideJumpFromInstance(inst: Instance): string {
  const present = new Set((inst.fields.get("slides") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1])));
  const links = [...(inst.atoms.get("SlideJumpLink") ?? [])]
    .sort(cmpAscii)
    .map((atom) => ({
      src: base(inst.lookup("srcSlide", atom)),
      dest: base(inst.lookup("destSlide", atom)),
    }));
  const bad = links.find((l) => present.has(l.src) && !present.has(l.dest));
  if (!bad) {
    throw new Error(`expected dangling slide jump link: ${JSON.stringify(links)}`);
  }
  const sortedSlides = Array.from(present).sort(cmpAscii);
  const ctLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '  <Default Extension="xml" ContentType="application/xml"/>',
    '  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>',
  ];
  const presRels = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
  ];
  const sldIds: string[] = [];
  const pkg: Record<string, string> = {};
  sortedSlides.forEach((s, idx) => {
    const part = SLIDE_PARTS[s];
    const rid = `rId${idx + 1}`;
    ctLines.push(
      `  <Override PartName="/ppt/slides/${part}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
    );
    presRels.push(
      `  <Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/${part}"/>`
    );
    sldIds.push(`<p:sldId id="${256 + idx}" r:id="${rid}"/>`);
    const jumpXml =
      s === bad.src
        ? `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Jump"><a:hlinkClick r:id="rId1" action="ppaction://hlinksldjump"/></p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr/></p:sp>`
        : "";
    pkg[`ppt/slides/${part}`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" ' +
      'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
      `  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${jumpXml}</p:spTree></p:cSld>\n` +
      "</p:sld>";
    if (s === bad.src) {
      pkg[`ppt/slides/_rels/${part}.rels`] =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
        `  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="${SLIDE_PARTS[bad.dest]}"/>\n` +
        "</Relationships>";
    }
  });
  ctLines.push("</Types>");
  presRels.push("</Relationships>");
  pkg["[Content_Types].xml"] = ctLines.join("\n");
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/_rels/presentation.xml.rels"] = presRels.join("\n");
  pkg["ppt/presentation.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    `  <p:sldIdLst>${sldIds.join("")}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/>\n` +
    "</p:presentation>";
  const outPath = join(PPTX_OUT_DIR, "alloy-dangling-slide-jump.pptx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildBadCommentAuthorFromInstance(inst: Instance): string {
  const defAtoms = (inst.fields.get("authors") ?? []).filter((t) => t.length >= 2).map((t) => t[1]).sort(cmpAscii);
  const defIndices = defAtoms.map((a) => parseInt(inst.lookup("idx", a), 10)).sort((a, b) => a - b);
  const defSet = new Set(defIndices);
  const commentAuthors = [...(inst.atoms.get("CellComment") ?? [])]
    .sort(cmpAscii)
    .map((a) => parseInt(inst.lookup("authorIdx", a), 10));
  if (!commentAuthors.some((ai) => !defSet.has(ai))) {
    throw new Error(`expected out-of-bounds authorIdx: ${JSON.stringify(commentAuthors)}`);
  }
  const ct =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n' +
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\n' +
    '  <Override PartName="/xl/comments1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.comments+xml"/>\n' +
    "</Types>";
  const rootRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  const wbRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    "</Relationships>";
  const sheetRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="../comments1.xml"/>\n' +
    "</Relationships>";
  const wb =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  const sheet =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n' +
    '  <sheetData><row r="1"><c r="A1"><v>10</v></c></row></sheetData>\n' +
    "</worksheet>";
  const authorsXml = defIndices.map((i) => `<author>Author ${i}</author>`).join("");
  const commentListXml = commentAuthors
    .map((ai, i) => `<comment ref="A${i + 1}" authorId="${ai}"><text><t>Invalid author ${ai}</t></text></comment>`)
    .join("");
  const commentsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<comments xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n' +
    `  <authors>${authorsXml}</authors>\n` +
    `  <commentList>${commentListXml}</commentList>\n` +
    "</comments>";
  const outPath = join(XLSX_OUT_DIR, "alloy-bad-comment-author.xlsx");
  writeDeterministicPkg(outPath, {
    "[Content_Types].xml": ct,
    "_rels/.rels": rootRels,
    "xl/_rels/workbook.xml.rels": wbRels,
    "xl/workbook.xml": wb,
    "xl/worksheets/_rels/sheet1.xml.rels": sheetRels,
    "xl/worksheets/sheet1.xml": sheet,
    "xl/comments1.xml": commentsXml,
  });
  return outPath;
}

const LAYOUT_PARTS: Record<string, string> = { Layout1: "slideLayout1.xml", Layout2: "slideLayout2.xml" };
const MASTER_PARTS: Record<string, string> = { Master1: "slideMaster1.xml" };

function buildMissingSlideLayoutFromInstance(inst: Instance): string {
  const presentSlides = (inst.fields.get("slides") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1])).sort(cmpAscii);
  const presentLayouts = (inst.fields.get("layouts") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1])).sort(cmpAscii);
  const presentMasters = (inst.fields.get("masters") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1])).sort(cmpAscii);
  const slideSet = new Set(presentSlides);
  const layoutSet = new Set(presentLayouts);
  const rels = [...(inst.atoms.get("SlideLayoutRel") ?? [])].sort(cmpAscii).map((atom) => ({
    slide: base(inst.lookup("slide", atom)),
    layout: base(inst.lookup("layout", atom)),
  }));
  if (!rels.some((r) => slideSet.has(r.slide) && !layoutSet.has(r.layout))) {
    throw new Error(`expected dangling slideLayout rel: ${JSON.stringify(rels)} layouts=${JSON.stringify(presentLayouts)}`);
  }
  const ctLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '  <Default Extension="xml" ContentType="application/xml"/>',
    '  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>',
  ];
  const presRels = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
  ];
  const sldIds: string[] = [];
  const pkg: Record<string, string> = {};
  presentSlides.forEach((s, idx) => {
    const rid = `rId${idx + 1}`;
    const part = SLIDE_PARTS[s];
    ctLines.push(
      `  <Override PartName="/ppt/slides/${part}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
    );
    presRels.push(
      `  <Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/${part}"/>`
    );
    sldIds.push(`<p:sldId id="${256 + idx}" r:id="${rid}"/>`);
    pkg[`ppt/slides/${part}`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">\n' +
      '  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>\n' +
      "</p:sld>";
    const slideRels = rels.filter((r) => r.slide === s);
    const chosen = slideRels.find((r) => !layoutSet.has(r.layout)) ?? slideRels[0];
    if (chosen) {
      pkg[`ppt/slides/_rels/${part}.rels`] =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
        `  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/${LAYOUT_PARTS[chosen.layout]}"/>\n` +
        "</Relationships>";
    }
  });
  for (const l of presentLayouts) {
    const part = LAYOUT_PARTS[l];
    ctLines.push(
      `  <Override PartName="/ppt/slideLayouts/${part}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>`
    );
    pkg[`ppt/slideLayouts/${part}`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<p:sldLayout xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" type="title">\n' +
      '  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>\n' +
      "</p:sldLayout>";
  }
  for (const m of presentMasters) {
    const part = MASTER_PARTS[m];
    ctLines.push(
      `  <Override PartName="/ppt/slideMasters/${part}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>`
    );
    pkg[`ppt/slideMasters/${part}`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<p:sldMaster xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">\n' +
      '  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>\n' +
      "</p:sldMaster>";
  }
  ctLines.push("</Types>");
  presRels.push("</Relationships>");
  pkg["[Content_Types].xml"] = ctLines.join("\n");
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/_rels/presentation.xml.rels"] = presRels.join("\n");
  pkg["ppt/presentation.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    `  <p:sldIdLst>${sldIds.join("")}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/>\n` +
    "</p:presentation>";
  const outPath = join(PPTX_OUT_DIR, "alloy-missing-layout.pptx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

const PIVOT_CACHE_PARTS: Record<string, string> = {
  Cache1: "pivotCacheDefinition1.xml",
  Cache2: "pivotCacheDefinition2.xml",
};

function buildMissingPivotCacheFromInstance(inst: Instance): string {
  const presentCaches = new Set(
    (inst.fields.get("caches") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]))
  );
  const refs = [...(inst.atoms.get("PivotTablePart") ?? [])]
    .sort(cmpAscii)
    .map((atom) => base(inst.lookup("cacheRef", atom)));
  const danglingCache = refs.find((c) => !presentCaches.has(c));
  if (!danglingCache) {
    throw new Error(`expected dangling pivot cache ref: refs=${JSON.stringify(refs)} caches=${JSON.stringify([...presentCaches])}`);
  }
  const cachePart = PIVOT_CACHE_PARTS[danglingCache];
  const ctLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '  <Default Extension="xml" ContentType="application/xml"/>',
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>',
    '  <Override PartName="/xl/pivotTables/pivotTable1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.pivotTable+xml"/>',
  ];
  const pkg: Record<string, string> = {};
  for (const c of Array.from(presentCaches).sort(cmpAscii)) {
    const p = PIVOT_CACHE_PARTS[c];
    ctLines.push(
      `  <Override PartName="/xl/pivotCache/${p}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.pivotCacheDefinition+xml"/>`
    );
    pkg[`xl/pivotCache/${p}`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<pivotCacheDefinition xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" recordCount="0">\n' +
      '  <cacheSource type="worksheet"><worksheetSource ref="A1:B2" sheet="Sheet1"/></cacheSource>\n' +
      '  <cacheFields count="1"><cacheField name="Region" numFmtId="0"/></cacheFields>\n' +
      "</pivotCacheDefinition>";
  }
  ctLines.push("</Types>");
  pkg["[Content_Types].xml"] = ctLines.join("\n");
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  pkg["xl/_rels/workbook.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    "</Relationships>";
  pkg["xl/workbook.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  pkg["xl/worksheets/_rels/sheet1.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/pivotTable" Target="../pivotTables/pivotTable1.xml"/>\n' +
    "</Relationships>";
  pkg["xl/worksheets/sheet1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n' +
    '  <sheetData><row r="1"><c r="A1"><v>1</v></c></row></sheetData>\n' +
    "</worksheet>";
  pkg["xl/pivotTables/_rels/pivotTable1.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    `  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/pivotCacheDefinition" Target="../pivotCache/${cachePart}"/>\n` +
    "</Relationships>";
  pkg["xl/pivotTables/pivotTable1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<pivotTableDefinition xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" name="DanglingPivot" cacheId="99">\n' +
    '  <location ref="A1:A1" firstHeaderRow="1" firstDataRow="1" firstDataCol="0"/>\n' +
    "</pivotTableDefinition>";
  const outPath = join(XLSX_OUT_DIR, "alloy-missing-pivot-cache.xlsx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildDupSdtIdFromInstance(inst: Instance): string {
  const ids = [...(inst.atoms.get("SdtControl") ?? [])]
    .sort(cmpAscii)
    .map((atom) => parseInt(inst.lookup("sdtId", atom), 10));
  if (ids.length < 2 || new Set(ids).size === ids.length) {
    throw new Error(`expected duplicate sdtId in SdtControl: ${JSON.stringify(ids)}`);
  }
  const sdtsXml = ids
    .map(
      (id, idx) =>
        `    <w:sdt><w:sdtPr><w:id w:val="${id}"/><w:alias w:val="Ctrl${idx + 1}"/></w:sdtPr>` +
        `<w:sdtContent><w:p><w:r><w:t>Control ${idx + 1}</w:t></w:r></w:p></w:sdtContent></w:sdt>`
    )
    .join("\n");
  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    "  <w:body>\n" +
    `${sdtsXml}\n` +
    "    <w:sectPr/>\n" +
    "  </w:body>\n" +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-dup-sdt-id.docx"), docXml);
}

function buildInvalidOutlineLevelFromInstance(inst: Instance): string {
  const rows = [...(inst.atoms.get("RowOutline") ?? [])]
    .map((atom) => ({
      atom,
      rowIdx: parseInt(inst.lookup("rowIdx", atom), 10),
      level: parseInt(inst.lookup("level", atom), 10),
    }))
    .sort((a, b) => a.rowIdx - b.rowIdx || cmpAscii(a.atom, b.atom));
  if (!rows.some((r) => r.level >= 8)) {
    throw new Error(`expected RowOutline with level >= 8: ${JSON.stringify(rows)}`);
  }
  const rowsXml = rows
    .map((r) => `    <row r="${r.rowIdx}" outlineLevel="${r.level}"><c r="A${r.rowIdx}"><v>${r.level}</v></c></row>`)
    .join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n' +
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  pkg["xl/_rels/workbook.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    "</Relationships>";
  pkg["xl/workbook.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  pkg["xl/worksheets/sheet1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n' +
    '  <sheetFormatPr defaultRowHeight="15" outlineLevelRow="8"/>\n' +
    '  <sheetData>\n' +
    `${rowsXml}\n` +
    "  </sheetData>\n" +
    "</worksheet>";
  const outPath = join(XLSX_OUT_DIR, "alloy-invalid-outline-level.xlsx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildBadSlideCommentAuthorFromInstance(inst: Instance): string {
  const authors = [...(inst.atoms.get("CommentAuthor") ?? [])]
    .map((atom) => ({
      atom,
      id: parseInt(inst.lookup("authorId", atom), 10),
    }))
    .sort((a, b) => a.id - b.id || cmpAscii(a.atom, b.atom));
  const authorSet = new Set(authors.map((a) => a.id));
  const comments = [...(inst.atoms.get("SlideComment") ?? [])]
    .map((atom) => ({
      atom,
      refAuthorId: parseInt(inst.lookup("refAuthorId", atom), 10),
    }))
    .sort((a, b) => a.refAuthorId - b.refAuthorId || cmpAscii(a.atom, b.atom));
  if (authors.length === 0 || !comments.some((c) => c.refAuthorId >= 0 && !authorSet.has(c.refAuthorId))) {
    throw new Error(`expected dangling SlideComment authorId: authors=${JSON.stringify(authors)} comments=${JSON.stringify(comments)}`);
  }
  const authorXml = authors
    .map(
      (a, idx) =>
        `  <p:cmAuthor id="${a.id}" name="Author${a.id}" initials="A${a.id}" lastIdx="1" clrIdx="${idx}"/>`
    )
    .join("\n");
  const commentXml = comments
    .map(
      (c, idx) =>
        `  <p:cm authorId="${c.refAuthorId}" dt="2026-01-01T00:00:00.000" idx="${idx + 1}"><p:pos x="100" y="100"/><p:text>Comment ${c.refAuthorId}</p:text></p:cm>`
    )
    .join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>\n' +
    '  <Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n' +
    '  <Override PartName="/ppt/commentAuthors.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.commentAuthors+xml"/>\n' +
    '  <Override PartName="/ppt/comments/comment1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.comments+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/_rels/presentation.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>\n' +
    '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/commentAuthors" Target="commentAuthors.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/presentation.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/>\n' +
    "</p:presentation>";
  pkg["ppt/commentAuthors.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:cmAuthorLst xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">\n' +
    `${authorXml}\n` +
    "</p:cmAuthorLst>";
  pkg["ppt/slides/_rels/slide1.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="../comments/comment1.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/slides/slide1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">\n' +
    '  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>\n' +
    "</p:sld>";
  pkg["ppt/comments/comment1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:cmLst xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">\n' +
    `${commentXml}\n` +
    "</p:cmLst>";
  const outPath = join(PPTX_OUT_DIR, "alloy-bad-slide-comment-author.pptx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildInvalidBreakSpanFromInstance(inst: Instance): string {
  const breaks = [...(inst.atoms.get("PageBreak") ?? [])]
    .map((atom) => ({
      atom,
      breakId: parseInt(inst.lookup("breakId", atom), 10),
      minIdx: parseInt(inst.lookup("minIdx", atom), 10),
      maxIdx: parseInt(inst.lookup("maxIdx", atom), 10),
    }))
    .sort((a, b) => a.breakId - b.breakId || cmpAscii(a.atom, b.atom));
  if (!breaks.some((b) => b.minIdx > b.maxIdx)) {
    throw new Error(`expected inverted PageBreak minIdx > maxIdx: ${JSON.stringify(breaks)}`);
  }
  const brkXml = breaks
    .map((b) => `    <brk id="${b.breakId}" min="${b.minIdx}" max="${b.maxIdx}" man="1"/>`)
    .join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n' +
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  pkg["xl/_rels/workbook.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    "</Relationships>";
  pkg["xl/workbook.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  pkg["xl/worksheets/sheet1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n' +
    '  <sheetData><row r="1"><c r="A1"><v>1</v></c></row></sheetData>\n' +
    `  <rowBreaks count="${breaks.length}" manualBreakCount="${breaks.length}">\n` +
    `${brkXml}\n` +
    "  </rowBreaks>\n" +
    "</worksheet>";
  const outPath = join(XLSX_OUT_DIR, "alloy-invalid-break-span.xlsx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildDanglingConnectorFromInstance(inst: Instance): string {
  const presentAtoms = new Set(
    (inst.fields.get("shapes") ?? []).filter((t) => t.length >= 2).map((t) => t[1])
  );
  const shapes = [...presentAtoms]
    .map((atom) => ({
      atom,
      id: parseInt(inst.lookup("shapeId", atom), 10),
    }))
    .sort((a, b) => a.id - b.id || cmpAscii(a.atom, b.atom));
  const shapeSet = new Set(shapes.map((s) => s.id));
  const conns = [...(inst.atoms.get("Connector") ?? [])]
    .map((atom) => ({
      atom,
      startShapeId: parseInt(inst.lookup("startShapeId", atom), 10),
      endShapeId: parseInt(inst.lookup("endShapeId", atom), 10),
    }))
    .filter((c) => c.startShapeId >= 1 && c.endShapeId >= 1)
    .sort((a, b) => a.startShapeId - b.startShapeId || a.endShapeId - b.endShapeId || cmpAscii(a.atom, b.atom));
  if (
    shapes.length === 0 ||
    !conns.some((c) => shapeSet.has(c.startShapeId) && c.endShapeId >= 1 && !shapeSet.has(c.endShapeId))
  ) {
    throw new Error(`expected dangling Connector endShapeId: shapes=${JSON.stringify(shapes)} conns=${JSON.stringify(conns)}`);
  }
  const spXml = shapes
    .map(
      (s, i) =>
        `      <p:sp><p:nvSpPr><p:cNvPr id="${s.id}" name="Box${s.id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
        `<p:spPr><a:xfrm><a:off x="${914400 + i * 2743200}" y="914400"/><a:ext cx="1828800" cy="914400"/></a:xfrm>` +
        `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:sp>`
    )
    .join("\n");
  const cxnXml = conns
    .map(
      (c, i) =>
        `      <p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${100 + i}" name="Conn${i + 1}"/><p:cNvCxnSpPr>` +
        `<a:stCxn id="${c.startShapeId}" idx="1"/><a:endCxn id="${c.endShapeId}" idx="3"/>` +
        `</p:cNvCxnSpPr><p:nvPr/></p:nvCxnSpPr>` +
        `<p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="914400" cy="914400"/></a:xfrm>` +
        `<a:prstGeom prst="bentConnector3"><a:avLst/></a:prstGeom></p:spPr></p:cxnSp>`
    )
    .join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>\n' +
    '  <Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/_rels/presentation.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/presentation.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/>\n' +
    "</p:presentation>";
  pkg["ppt/slides/slide1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">\n' +
    '  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>\n' +
    `${spXml}\n` +
    `${cxnXml}\n` +
    "  </p:spTree></p:cSld>\n" +
    "</p:sld>";
  const outPath = join(PPTX_OUT_DIR, "alloy-dangling-connector.pptx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildDanglingAbstractNumFromInstance(inst: Instance): string {
  const absAtoms = (inst.fields.get("abstracts") ?? []).map((t) => t[1]).sort(cmpAscii);
  const absIds = absAtoms
    .map((a) => Number.parseInt(inst.lookup("absId", a) || "0", 10))
    .filter((v) => v >= 0);
  const absSet = new Set(absIds);
  const nums = (inst.atoms.get("NumInstance") ?? [])
    .slice()
    .sort(cmpAscii)
    .map((n) => ({
      numId: Number.parseInt(inst.lookup("numId", n) || "1", 10),
      refAbsId: Number.parseInt(inst.lookup("refAbsId", n) || "-1", 10),
    }))
    .filter((n) => n.numId >= 1 && n.refAbsId >= 0);
  const bad = nums.find((n) => !absSet.has(n.refAbsId));
  if (absIds.length === 0 || !bad) {
    throw new Error(`expected dangling abstractNumId: absIds=${JSON.stringify(absIds)} nums=${JSON.stringify(nums)}`);
  }
  const absXml = absIds
    .map(
      (id) =>
        `  <w:abstractNum w:abstractNumId="${id}"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/></w:lvl></w:abstractNum>`
    )
    .join("\n");
  const numXml = nums
    .map((n) => `  <w:num w:numId="${n.numId}"><w:abstractNumId w:val="${n.refAbsId}"/></w:num>`)
    .join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>\n' +
    '  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>\n' +
    "</Relationships>";
  pkg["word/_rels/document.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>\n' +
    "</Relationships>";
  pkg["word/numbering.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    `${absXml}\n` +
    `${numXml}\n` +
    "</w:numbering>";
  pkg["word/document.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>\n' +
    `  <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="${bad.numId}"/></w:numPr></w:pPr><w:r><w:t>Dangling numbering</w:t></w:r></w:p>\n` +
    "</w:body></w:document>";
  const outPath = join(OUT_DIR, "alloy-dangling-abstractnum.docx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildDanglingBasedOnFromInstance(inst: Instance): string {
  const defAtoms = (inst.fields.get("defs") ?? []).map((t) => t[1]).sort(cmpAscii);
  const defs = defAtoms.map((d) => ({
    sid: inst.lookup("sid", d),
    basedOn: inst.lookup("basedOn", d),
  }));
  const sidSet = new Set(defs.map((d) => d.sid));
  const bad = defs.find((d) => d.basedOn && !sidSet.has(d.basedOn));
  if (!bad) {
    throw new Error(`expected dangling basedOn style: defs=${JSON.stringify(defs)}`);
  }
  const cleanName = (atom: string) => atom.replace(/[^A-Za-z0-9_]/g, "_");
  const stylesXml = defs
    .map(
      (d) =>
        `  <w:style w:type="paragraph" w:styleId="${cleanName(d.sid)}"><w:name w:val="${cleanName(d.sid)}"/>` +
        (d.basedOn ? `<w:basedOn w:val="${cleanName(d.basedOn)}"/>` : "") +
        "</w:style>"
    )
    .join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>\n' +
    '  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>\n' +
    "</Relationships>";
  pkg["word/_rels/document.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n' +
    "</Relationships>";
  pkg["word/styles.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    `${stylesXml}\n` +
    "</w:styles>";
  pkg["word/document.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>\n' +
    `  <w:p><w:pPr><w:pStyle w:val="${cleanName(bad.sid)}"/></w:pPr><w:r><w:t>Dangling basedOn</w:t></w:r></w:p>\n` +
    "</w:body></w:document>";
  const outPath = join(OUT_DIR, "alloy-dangling-basedon.docx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildBadCellXfIndexFromInstance(inst: Instance): string {
  const xfAtoms = (inst.fields.get("xfs") ?? []).map((t) => t[1]).sort(cmpAscii);
  const xfIndices = xfAtoms
    .map((x) => Number.parseInt(inst.lookup("xfIdx", x) || "0", 10))
    .filter((v) => v >= 0);
  const xfSet = new Set(xfIndices);
  const cells = (inst.atoms.get("StyledCell") ?? [])
    .slice()
    .sort(cmpAscii)
    .map((c) => Number.parseInt(inst.lookup("sIdx", c) || "-1", 10))
    .filter((v) => v >= 0);
  const badIdx = cells.find((v) => !xfSet.has(v));
  if (xfIndices.length === 0 || badIdx === undefined) {
    throw new Error(`expected out-of-bounds cellXf sIdx: xfs=${JSON.stringify(xfIndices)} cells=${JSON.stringify(cells)}`);
  }
  const xfCount = xfIndices.length;
  const badS = Math.max(badIdx, xfCount);
  const xfsXml = xfIndices.map(() => '    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>').join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n' +
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\n' +
    '  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  pkg["xl/_rels/workbook.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n' +
    "</Relationships>";
  pkg["xl/workbook.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  pkg["xl/styles.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n' +
    '  <fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>\n' +
    '  <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>\n' +
    '  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>\n' +
    `  <cellXfs count="${xfCount}">\n${xfsXml}\n  </cellXfs>\n` +
    "</styleSheet>";
  pkg["xl/worksheets/sheet1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>\n' +
    `  <row r="1"><c r="A1" s="${badS}"><v>42</v></c></row>\n` +
    "</sheetData></worksheet>";
  const outPath = join(XLSX_OUT_DIR, "alloy-bad-cellxf-index.xlsx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function colLetter1(col: number): string {
  return String.fromCharCode(64 + Math.max(1, Math.min(26, col)));
}

function buildOverlappingMergesFromInstance(inst: Instance): string {
  const mergeAtoms = (inst.fields.get("merges") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => t[1])
    .sort(cmpAscii);
  const ranges = mergeAtoms.map((m) => ({
    r1: Number.parseInt(inst.lookup("r1", m) || "1", 10),
    c1: Number.parseInt(inst.lookup("c1", m) || "1", 10),
    r2: Number.parseInt(inst.lookup("r2", m) || "1", 10),
    c2: Number.parseInt(inst.lookup("c2", m) || "1", 10),
  }));
  let hasOverlap = false;
  for (let i = 0; i < ranges.length; i++) {
    for (let j = i + 1; j < ranges.length; j++) {
      const a = ranges[i];
      const b = ranges[j];
      if (a.r1 <= b.r2 && b.r1 <= a.r2 && a.c1 <= b.c2 && b.c1 <= a.c2) {
        hasOverlap = true;
      }
    }
  }
  if (!hasOverlap) {
    throw new Error(`expected overlapping MergeRange atoms: ${JSON.stringify(ranges)}`);
  }
  const mergeXml = ranges
    .map((r) => `    <mergeCell ref="${colLetter1(r.c1)}${r.r1}:${colLetter1(r.c2)}${r.r2}"/>`)
    .join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n' +
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  pkg["xl/_rels/workbook.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    "</Relationships>";
  pkg["xl/workbook.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  pkg["xl/worksheets/sheet1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n' +
    '  <sheetData><row r="1"><c r="A1"><v>1</v></c></row></sheetData>\n' +
    `  <mergeCells count="${ranges.length}">\n${mergeXml}\n  </mergeCells>\n` +
    "</worksheet>";
  const outPath = join(XLSX_OUT_DIR, "alloy-overlapping-merges.xlsx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildMismatchedTblGridFromInstance(inst: Instance): string {
  const gridCols = (inst.fields.get("gridCols") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => t[1])
    .sort(cmpAscii);
  const rowAtoms = (inst.fields.get("rows") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => t[1])
    .sort(cmpAscii);
  const rowCellsMap = new Map<string, number[]>();
  for (const r of rowAtoms) {
    rowCellsMap.set(r, []);
  }
  for (const tuple of inst.fields.get("cells") ?? []) {
    if (tuple.length >= 2 && rowCellsMap.has(tuple[0])) {
      const span = Number.parseInt(inst.lookup("gridSpan", tuple[1]) || "1", 10);
      rowCellsMap.get(tuple[0])!.push(Math.max(1, span));
    }
  }
  const rows = rowAtoms.map((r) => rowCellsMap.get(r) ?? []);
  const hasMismatch =
    gridCols.length >= 1 &&
    rows.some((spans) => spans.reduce((acc, s) => acc + s, 0) > gridCols.length);
  if (!hasMismatch) {
    throw new Error(
      `expected mismatched tblGrid row spans: gridCols=${gridCols.length} rows=${JSON.stringify(rows)}`
    );
  }
  const gridColsXml = gridCols.map(() => '              <a:gridCol w="1524000"/>').join("\n");
  const rowsXml = rows
    .map((spans, rIdx) => {
      const effectiveSpans = spans.length > 0 ? spans : [1];
      const tcs = effectiveSpans
        .map((sp, cIdx) => {
          const spanAttr = sp > 1 ? ` gridSpan="${sp}"` : "";
          return (
            `              <a:tc${spanAttr}><a:txBody><a:bodyPr/><a:lstStyle/>` +
            `<a:p><a:r><a:t>R${rIdx + 1}C${cIdx + 1}</a:t></a:r></a:p></a:txBody><a:tcPr/></a:tc>`
          );
        })
        .join("\n");
      return `            <a:tr h="370840">\n${tcs}\n            </a:tr>`;
    })
    .join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>\n' +
    '  <Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/_rels/presentation.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/presentation.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/>\n' +
    "</p:presentation>";
  pkg["ppt/slides/slide1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">\n' +
    "  <p:cSld><p:spTree>\n" +
    '    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>\n' +
    "    <p:graphicFrame>\n" +
    '      <p:nvGraphicFramePr><p:cNvPr id="2" name="Table 1"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>\n' +
    '      <p:xfrm><a:off x="457200" y="457200"/><a:ext cx="4572000" cy="1143000"/></p:xfrm>\n' +
    '      <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">\n' +
    "        <a:tbl>\n" +
    "          <a:tblPr/>\n" +
    `          <a:tblGrid>\n${gridColsXml}\n          </a:tblGrid>\n` +
    `${rowsXml}\n` +
    "        </a:tbl>\n" +
    "      </a:graphicData></a:graphic>\n" +
    "    </p:graphicFrame>\n" +
    "  </p:spTree></p:cSld>\n" +
    "</p:sld>";
  const outPath = join(PPTX_OUT_DIR, "alloy-mismatched-tblgrid.pptx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildTableGridOverflowFromInstance(inst: Instance): string {
  const gridCols = (inst.fields.get("gridCols") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => t[1])
    .sort(cmpAscii);
  const rowAtoms = (inst.fields.get("rows") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => t[1])
    .sort(cmpAscii);
  const rowCellsMap = new Map<string, number[]>();
  for (const r of rowAtoms) {
    rowCellsMap.set(r, []);
  }
  for (const tuple of inst.fields.get("cells") ?? []) {
    if (tuple.length >= 2 && rowCellsMap.has(tuple[0])) {
      const span = Number.parseInt(inst.lookup("gridSpan", tuple[1]) || "1", 10);
      rowCellsMap.get(tuple[0])!.push(Math.max(1, span));
    }
  }
  const rows = rowAtoms.map((r) => rowCellsMap.get(r) ?? []);
  const hasOverflow =
    gridCols.length >= 1 &&
    rows.some((spans) => spans.reduce((acc, s) => acc + s, 0) > gridCols.length);
  if (!hasOverflow) {
    throw new Error(
      `expected overflowing Word tblGrid row spans: gridCols=${gridCols.length} rows=${JSON.stringify(rows)}`
    );
  }
  const gridColsXml = gridCols.map(() => '        <w:gridCol w:w="2400"/>').join("\n");
  const rowsXml = rows
    .map((spans, rIdx) => {
      const effectiveSpans = spans.length > 0 ? spans : [1];
      const tcs = effectiveSpans
        .map((sp, cIdx) => {
          const spanXml = sp > 1 ? `<w:gridSpan w:val="${sp}"/>` : "";
          return (
            `        <w:tc><w:tcPr>${spanXml}</w:tcPr>` +
            `<w:p><w:r><w:t>R${rIdx + 1}C${cIdx + 1}</w:t></w:r></w:p></w:tc>`
          );
        })
        .join("\n");
      return `      <w:tr>\n${tcs}\n      </w:tr>`;
    })
    .join("\n");
  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    "  <w:body>\n" +
    "    <w:tbl>\n" +
    "      <w:tblPr/>\n" +
    `      <w:tblGrid>\n${gridColsXml}\n      </w:tblGrid>\n` +
    `${rowsXml}\n` +
    "    </w:tbl>\n" +
    "    <w:sectPr/>\n" +
    "  </w:body>\n" +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-table-grid-overflow.docx"), docXml);
}

function buildDupTableColumnIdFromInstance(inst: Instance): string {
  const colAtoms = (inst.fields.get("cols") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => t[1])
    .sort(cmpAscii);
  const colIds = colAtoms.map((c) => Number.parseInt(inst.lookup("colId", c) || "1", 10));
  if (colIds.length < 2 || new Set(colIds).size === colIds.length) {
    throw new Error(`expected duplicate tableColumn @id: ${JSON.stringify(colIds)}`);
  }
  const endCol = colLetter1(colIds.length);
  const colsXml = colIds
    .map((id, idx) => `    <tableColumn id="${id}" name="Col${idx + 1}"/>`)
    .join("\n");
  const headerCells = colIds
    .map((_, idx) => `<c r="${colLetter1(idx + 1)}1" t="inlineStr"><is><t>Col${idx + 1}</t></is></c>`)
    .join("");
  const dataCells = colIds
    .map((id, idx) => `<c r="${colLetter1(idx + 1)}2"><v>${id}</v></c>`)
    .join("");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n' +
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\n' +
    '  <Override PartName="/xl/tables/table1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  pkg["xl/_rels/workbook.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    "</Relationships>";
  pkg["xl/workbook.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  pkg["xl/worksheets/_rels/sheet1.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table1.xml"/>\n' +
    "</Relationships>";
  pkg["xl/worksheets/sheet1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    "  <sheetData>\n" +
    `    <row r="1">${headerCells}</row>\n` +
    `    <row r="2">${dataCells}</row>\n` +
    "  </sheetData>\n" +
    '  <tableParts count="1"><tablePart r:id="rId1"/></tableParts>\n' +
    "</worksheet>";
  pkg["xl/tables/table1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    `<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="1" name="Table1" displayName="Table1" ref="A1:${endCol}2">\n` +
    `  <tableColumns count="${colIds.length}">\n${colsXml}\n  </tableColumns>\n` +
    "</table>";
  const outPath = join(XLSX_OUT_DIR, "alloy-dup-table-column-id.xlsx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

const ODF_STREAM_FILES: Record<string, { file: string; xml: string }> = {
  ContentXml: {
    file: "content.xml",
    xml:
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.3">\n' +
      "  <office:body><office:text><text:p>ODF manifest gap test</text:p></office:text></office:body>\n" +
      "</office:document-content>",
  },
  StylesXml: {
    file: "styles.xml",
    xml:
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" office:version="1.3"/>',
  },
  MetaXml: {
    file: "meta.xml",
    xml:
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" office:version="1.3"/>',
  },
};

function buildOdfMissingManifestFromInstance(inst: Instance): string {
  const zipStreams = (inst.fields.get("zipStreams") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => base(t[1]))
    .sort(cmpAscii);
  const manifestSet = new Set(
    (inst.fields.get("manifestEntries") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]))
  );
  if (!zipStreams.some((s) => !manifestSet.has(s))) {
    throw new Error(
      `expected undeclared ODF stream: zip=${JSON.stringify(zipStreams)} manifest=${JSON.stringify([...manifestSet])}`
    );
  }
  const mediaType = "application/vnd.oasis.opendocument.text";
  const entries: ZipWriteEntry[] = [{ name: "mimetype", data: Buffer.from(mediaType, "ascii"), store: true }];
  for (const s of zipStreams) {
    const def = ODF_STREAM_FILES[s];
    if (def) entries.push({ name: def.file, data: def.xml });
  }
  const manifestLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">',
    `  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="${mediaType}"/>`,
  ];
  for (const s of Array.from(manifestSet).sort(cmpAscii)) {
    const def = ODF_STREAM_FILES[s];
    if (def) {
      manifestLines.push(`  <manifest:file-entry manifest:full-path="${def.file}" manifest:media-type="text/xml"/>`);
    }
  }
  manifestLines.push("</manifest:manifest>");
  entries.push({ name: "META-INF/manifest.xml", data: manifestLines.join("\n") });
  const outPath = join(ODT_OUT_DIR, "alloy-odf-missing-manifest.odt");
  writeZip(outPath, entries, [1980, 1, 1, 0, 0, 0]);
  return outPath;
}

function buildUnclosedFieldFromInstance(inst: Instance): string {
  const begins = (inst.fields.get("begins") ?? []).filter((t) => t.length >= 2).length;
  const ends = (inst.fields.get("ends") ?? []).filter((t) => t.length >= 2).length;
  if (begins <= ends) {
    throw new Error(`expected begins > ends for unclosed field: begins=${begins} ends=${ends}`);
  }
  const runs: string[] = [];
  for (let i = 0; i < begins; i++) {
    runs.push('<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> PAGE </w:instrText></w:r>');
  }
  for (let i = 0; i < ends; i++) {
    runs.push('<w:r><w:fldChar w:fldCharType="end"/></w:r>');
  }
  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    `  <w:body><w:p>${runs.join("")}</w:p><w:sectPr/></w:body>\n` +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-unclosed-field.docx"), docXml);
}

const BLIP_REL_IDS: Record<string, string> = {
  ImgRel1: "rId10",
  ImgRel2: "rId11",
};

function buildDanglingBlipFromInstance(inst: Instance): string {
  const defined = new Set(
    (inst.fields.get("definedRels") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]))
  );
  const refs = (inst.atoms.get("BlipRef") ?? [])
    .slice()
    .sort(cmpAscii)
    .map((a) => base(inst.lookup("embedRel", a)));
  const dangling = refs.find((r) => !defined.has(r));
  if (!dangling) {
    throw new Error(`expected dangling a:blip r:embed: defined=${JSON.stringify([...defined])} refs=${JSON.stringify(refs)}`);
  }
  const badRid = BLIP_REL_IDS[dangling] ?? "rId99";
  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
    'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
    'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
    'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">\n' +
    "  <w:body><w:p><w:r><w:drawing><wp:inline>" +
    '<wp:extent cx="914400" cy="914400"/><wp:docPr id="1" name="Dangling"/>' +
    '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
    '<pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="missing.png"/><pic:cNvPicPr/></pic:nvPicPr>' +
    `<pic:blipFill><a:blip r:embed="${badRid}"/></pic:blipFill><pic:spPr/></pic:pic>` +
    "</a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p><w:sectPr/></w:body>\n" +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-dangling-blip.docx"), docXml);
}

const CLR_SLOT_NAMES: Record<string, string> = {
  Dk1: "dk1",
  Lt1: "lt1",
  Accent1: "accent1",
  Hlink: "hlink",
};

function buildMissingClrMapSlotFromInstance(inst: Instance): string {
  const defined = new Set(
    (inst.fields.get("definedSlots") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]))
  );
  const targets = (inst.atoms.get("ClrMapEntry") ?? [])
    .slice()
    .sort(cmpAscii)
    .map((a) => base(inst.lookup("targetSlot", a)));
  const missing = targets.find((t) => !defined.has(t));
  if (!missing) {
    throw new Error(`expected missing clrScheme slot: defined=${JSON.stringify([...defined])} targets=${JSON.stringify(targets)}`);
  }
  const schemeEntries = Array.from(defined)
    .sort(cmpAscii)
    .map((s) => {
      const tag = CLR_SLOT_NAMES[s] ?? "dk1";
      return `      <a:${tag}><a:srgbClr val="112233"/></a:${tag}>`;
    })
    .join("\n");
  const missingSlot = CLR_SLOT_NAMES[missing] ?? "hlink";
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>\n' +
    '  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>\n' +
    '  <Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/_rels/presentation.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/presentation.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldSz cx="9144000" cy="6858000"/>\n' +
    "</p:presentation>";
  pkg["ppt/slideMasters/_rels/slideMaster1.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/slideMasters/slideMaster1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:sldMaster xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">\n' +
    `  <p:clrMap bg1="${missingSlot}" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>\n` +
    "</p:sldMaster>";
  pkg["ppt/theme/theme1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="IncompleteTheme">\n' +
    '  <a:themeElements><a:clrScheme name="Incomplete">\n' +
    `${schemeEntries}\n` +
    "  </a:clrScheme></a:themeElements>\n" +
    "</a:theme>";
  const outPath = join(PPTX_OUT_DIR, "alloy-missing-clrmap-slot.pptx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildEmptyOmmlFracFromInstance(inst: Instance): string {
  const fracs = (inst.atoms.get("OmmlFrac") ?? [])
    .slice()
    .sort(cmpAscii)
    .map((f) => ({
      hasNum: Number.parseInt(inst.lookup("hasNum", f) || "0", 10),
      hasDen: Number.parseInt(inst.lookup("hasDen", f) || "0", 10),
    }));
  if (!fracs.some((f) => f.hasNum === 1 && f.hasDen === 0)) {
    throw new Error(`expected OmmlFrac missing denominator: ${JSON.stringify(fracs)}`);
  }
  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
    'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">\n' +
    "  <w:body><w:p><m:oMath><m:f><m:num><m:r><m:t>x</m:t></m:r></m:num></m:f></m:oMath></w:p><w:sectPr/></w:body>\n" +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-empty-omml-frac.docx"), docXml);
}

function writeAlloyPdf(filename: string, buf: Buffer): string {
  mkdirSync(PDF_OUT_DIR, { recursive: true });
  const outPath = join(PDF_OUT_DIR, filename);
  writeFileSync(outPath, buf);
  return outPath;
}

function buildPdfBadXrefFromInstance(inst: Instance): string {
  const entries = (inst.fields.get("entries") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => Number.parseInt(inst.lookup("objNum", t[1]) || "1", 10))
    .filter((n) => n >= 1);
  const entrySet = new Set(entries);
  const refs = (inst.atoms.get("IndirectRef") ?? [])
    .slice()
    .sort(cmpAscii)
    .map((a) => Number.parseInt(inst.lookup("targetObj", a) || "0", 10))
    .filter((n) => n >= 1);
  const badRef = refs.find((r) => !entrySet.has(r));
  if (entries.length === 0 || badRef === undefined) {
    throw new Error(`expected dangling PDF xref ref: entries=${JSON.stringify(entries)} refs=${JSON.stringify(refs)}`);
  }
  const danglingId = Math.max(99, badRef + 10);
  const buf = buildPdf({
    version: "1.7",
    rootId: 1,
    objects: [
      { id: 1, body: `<< /Type /Catalog /Pages 2 0 R /Metadata ${danglingId} 0 R >>` },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      { id: 3, body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>" },
    ],
  });
  return writeAlloyPdf("alloy-pdf-bad-xref.pdf", buf);
}

function buildPdfCyclicPagesFromInstance(inst: Instance): string {
  const kids = (inst.fields.get("kids") ?? []).filter((t) => t.length >= 2);
  if (kids.length === 0) {
    throw new Error("expected cyclic /Pages /Kids edges in pdf_pagetree");
  }
  const buf = buildPdf({
    version: "1.7",
    rootId: 1,
    objects: [
      { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      { id: 3, body: "<< /Type /Pages /Parent 2 0 R /Kids [2 0 R] /Count 1 >>" },
    ],
  });
  return writeAlloyPdf("alloy-pdf-cyclic-pages.pdf", buf);
}

function buildPdfDanglingResourceFromInstance(inst: Instance): string {
  const pageFonts = new Map<string, Set<string>>();
  for (const t of inst.fields.get("fontResources") ?? []) {
    if (t.length >= 2) {
      if (!pageFonts.has(t[0])) pageFonts.set(t[0], new Set());
      pageFonts.get(t[0])!.add(base(t[1]));
    }
  }
  let badFont: string | undefined;
  for (const op of (inst.atoms.get("StreamFontOp") ?? []).slice().sort(cmpAscii)) {
    const owner = inst.lookup("owner", op);
    const fname = base(inst.lookup("fontName", op));
    const defined = pageFonts.get(owner);
    if (defined && defined.size > 0 && !defined.has(fname)) {
      badFont = fname;
      break;
    }
  }
  if (!badFont) {
    throw new Error("expected dangling PDF /Font resource reference");
  }
  const stream = `BT /${badFont} 12 Tf 72 720 Td (Dangling font) Tj ET`;
  const buf = buildPdf({
    version: "1.7",
    rootId: 1,
    objects: [
      { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      {
        id: 3,
        body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F0 4 0 R >> >> /Contents 5 0 R >>",
      },
      { id: 4, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
      { id: 5, body: `<< /Length ${Buffer.from(stream, "ascii").length} >>\nstream\n${stream}\nendstream` },
    ],
  });
  return writeAlloyPdf("alloy-pdf-dangling-resource.pdf", buf);
}

function buildPdfInvalidEncryptFromInstance(inst: Instance): string {
  const dicts = (inst.atoms.get("EncryptDict") ?? [])
    .slice()
    .sort(cmpAscii)
    .map((a) => ({
      v: Number.parseInt(inst.lookup("v", a) || "0", 10),
      r: Number.parseInt(inst.lookup("r", a) || "0", 10),
      keyLen: Number.parseInt(inst.lookup("keyLen", a) || "0", 10),
    }));
  const bad = dicts.find((d) => d.v === 5 && (d.r < 5 || d.keyLen !== 256));
  if (!bad) {
    throw new Error(`expected invalid /V=5 EncryptDict: ${JSON.stringify(dicts)}`);
  }
  const buf = buildPdf({
    version: "2.0",
    rootId: 1,
    objects: [
      { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      { id: 3, body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>" },
      { id: 4, body: `<< /Filter /Standard /V ${bad.v} /R ${bad.r} /Length ${bad.keyLen} /P -4 >>` },
    ],
  });
  return writeAlloyPdf("alloy-pdf-invalid-encrypt.pdf", buf);
}

function buildPdfDanglingOcgFromInstance(inst: Instance): string {
  const declared = new Set(
    (inst.fields.get("declared") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]))
  );
  const ocmdOcgs = (inst.fields.get("ocgs") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]));
  const dangling = ocmdOcgs.find((g) => !declared.has(g));
  if (declared.size === 0 || !dangling) {
    throw new Error(`expected dangling OCG ref: declared=${JSON.stringify([...declared])} ocmd=${JSON.stringify(ocmdOcgs)}`);
  }
  const buf = buildPdf({
    version: "1.7",
    rootId: 1,
    objects: [
      { id: 1, body: "<< /Type /Catalog /Pages 2 0 R /OCProperties << /OCGs [4 0 R] /D << /BaseState /ON >> >> >>" },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      { id: 3, body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Properties << /MC0 5 0 R >> >> >>" },
      { id: 4, body: "<< /Type /OCG /Name (DeclaredLayer) >>" },
      { id: 5, body: "<< /Type /OCMD /OCGs [6 0 R] /P /AllOn >>" },
      { id: 6, body: `<< /Type /OCG /Name (${dangling}Undeclared) >>` },
    ],
  });
  return writeAlloyPdf("alloy-pdf-dangling-ocg.pdf", buf);
}

function buildPdfDanglingStructFromInstance(inst: Instance): string {
  const emitted = new Set(
    (inst.fields.get("emitted") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]))
  );
  const refs = (inst.fields.get("refs") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]));
  const dangling = refs.find((m) => !emitted.has(m));
  if (emitted.size === 0 || !dangling) {
    throw new Error(`expected dangling MCID: emitted=${JSON.stringify([...emitted])} refs=${JSON.stringify(refs)}`);
  }
  const marked = "/P << /MCID 0 >> BDC\nBT /F1 12 Tf 72 720 Td (Tagged) Tj ET\nEMC";
  const buf = buildPdf({
    version: "2.0",
    rootId: 1,
    objects: [
      { id: 1, body: "<< /Type /Catalog /Pages 2 0 R /MarkInfo << /Marked true >> /StructTreeRoot 6 0 R >>" },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      { id: 3, body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>" },
      { id: 4, body: `<< /Length ${Buffer.from(marked, "latin1").length} >>\nstream\n${marked}\nendstream` },
      { id: 5, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
      { id: 6, body: "<< /Type /StructTreeRoot /K [7 0 R] /ParentTree << /Nums [0 7 0 R] >> >>" },
      { id: 7, body: "<< /Type /StructElem /S /P /P 3 0 R /K [99] >>" },
    ],
  });
  return writeAlloyPdf("alloy-pdf-dangling-struct.pdf", buf);
}

function buildPdfOrphanWidgetFromInstance(inst: Instance): string {
  const fields = new Set(
    (inst.fields.get("fields") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]))
  );
  const widgets = (inst.fields.get("widgets") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]));
  const orphan = widgets.find((w) => !fields.has(w));
  if (fields.size === 0 || !orphan) {
    throw new Error(`expected orphan widget: fields=${JSON.stringify([...fields])} widgets=${JSON.stringify(widgets)}`);
  }
  const buf = buildPdf({
    version: "1.7",
    rootId: 1,
    objects: [
      { id: 1, body: "<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [4 0 R] >> >>" },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      { id: 3, body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Annots [4 0 R 5 0 R] >>" },
      { id: 4, body: "<< /Type /Annot /Subtype /Widget /FT /Tx /T (DeclaredField) /Rect [72 680 220 704] >>" },
      { id: 5, body: `<< /Type /Annot /Subtype /Widget /FT /Tx /T (${orphan}Orphan) /Rect [72 640 220 664] >>` },
    ],
  });
  return writeAlloyPdf("alloy-pdf-orphan-widget.pdf", buf);
}

function buildPdfDanglingPopupFromInstance(inst: Instance): string {
  const markups = new Set(
    (inst.fields.get("markups") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]))
  );
  const parents = (inst.fields.get("parent") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]));
  const dangling = parents.find((m) => !markups.has(m));
  if (markups.size === 0 || !dangling) {
    throw new Error(`expected dangling Popup parent: markups=${JSON.stringify([...markups])} parents=${JSON.stringify(parents)}`);
  }
  const buf = buildPdf({
    version: "1.7",
    rootId: 1,
    objects: [
      { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      { id: 3, body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Annots [4 0 R 5 0 R] >>" },
      { id: 4, body: "<< /Type /Annot /Subtype /Text /Rect [72 700 96 724] /Contents (Note) >>" },
      { id: 5, body: "<< /Type /Annot /Subtype /Popup /Rect [110 660 280 724] /Parent 6 0 R /Open true >>" },
      { id: 6, body: `<< /Type /Annot /Subtype /Text /Rect [72 600 96 624] /Contents (${dangling}Unlisted) >>` },
    ],
  });
  return writeAlloyPdf("alloy-pdf-dangling-popup.pdf", buf);
}

function buildPdfBadWidgetApStateFromInstance(inst: Instance): string {
  const states = new Set(
    (inst.fields.get("apNormalStates") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]))
  );
  const active = (inst.fields.get("activeState") ?? []).filter((t) => t.length >= 2).map((t) => base(t[1]));
  const missing = active.find((s) => !states.has(s));
  if (states.size === 0 || !missing) {
    throw new Error(`expected invalid Widget /AS state: states=${JSON.stringify([...states])} active=${JSON.stringify(active)}`);
  }
  const presentState = [...states].sort(cmpAscii)[0];
  const buf = buildPdf({
    version: "1.7",
    rootId: 1,
    objects: [
      { id: 1, body: "<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [4 0 R] >> >>" },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      { id: 3, body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Annots [4 0 R] >>" },
      {
        id: 4,
        body:
          `<< /Type /Annot /Subtype /Widget /FT /Btn /T (BadApBox) /AS /${missing} ` +
          `/AP << /N << /${presentState} 5 0 R >> >> /Rect [72 680 86 694] /P 3 0 R >>`,
      },
      { id: 5, body: "<< /Type /XObject /Subtype /Form /BBox [0 0 14 14] /Length 0 >>\nstream\n\nendstream" },
    ],
  });
  return writeAlloyPdf("alloy-pdf-bad-widget-ap.pdf", buf);
}

const TINY_PNG_1X1 = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
  "hex"
);

function buildVmlDanglingImgFromInstance(inst: Instance): string {
  const definedParts = Array.from(
    new Set((inst.fields.get("definedParts") ?? []).filter((t) => t.length >= 2).map((t) => t[1]))
  ).sort(cmpAscii);
  const definedSet = new Set(definedParts);
  const shapeImgRels = (inst.fields.get("imgRel") ?? [])
    .filter((t) => t.length >= 2)
    .map(([shape, part]) => ({ shape, part }))
    .sort((a, b) => cmpAscii(a.shape, b.shape));
  const dangling = shapeImgRels.find((r) => !definedSet.has(r.part));
  if (definedParts.length === 0 || !dangling) {
    throw new Error(
      `expected dangling VML imagedata ref: defined=${JSON.stringify(definedParts)} imgRel=${JSON.stringify(shapeImgRels)}`
    );
  }
  const partToRid = new Map<string, string>();
  const relLines = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
  ];
  const extraParts: Record<string, string | Uint8Array> = {};
  definedParts.forEach((part, idx) => {
    const rid = `rId${idx + 2}`;
    const fname = `media/vml${idx + 1}.png`;
    partToRid.set(part, rid);
    relLines.push(
      `  <Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${fname}"/>`
    );
    extraParts[`word/${fname}`] = TINY_PNG_1X1;
  });
  relLines.push("</Relationships>");
  const missingRid = `rId${definedParts.length + 90}`;
  const shapesXml = shapeImgRels
    .map((r, idx) => {
      const rid = partToRid.get(r.part) ?? missingRid;
      return (
        `<w:pict><v:shape id="VmlShape${idx + 1}" type="#_x0000_t75" style="width:72pt;height:72pt">` +
        `<v:imagedata r:id="${rid}"/></v:shape></w:pict>`
      );
    })
    .join("");
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;
  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
    'xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <w:body><w:p><w:r>' +
    '<w:pict><v:shapetype id="_x0000_t75" coordsize="21600,21600" o:spt="75"/></w:pict>' +
    `${shapesXml}<w:t>VML dangling imagedata</w:t></w:r></w:p><w:sectPr/></w:body>\n` +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-vml-dangling-img.docx"), docXml, {
    docRels: relLines.join("\n"),
    extraParts,
    contentTypes,
  });
}

function buildDgmDanglingCxnFromInstance(inst: Instance): string {
  const docPts = new Map<string, string[]>();
  for (const [doc, pt] of (inst.fields.get("pts") ?? []).filter((t) => t.length >= 2)) {
    if (!docPts.has(doc)) docPts.set(doc, []);
    docPts.get(doc)!.push(pt);
  }
  const docCxns = new Map<string, string[]>();
  for (const [doc, cxn] of (inst.fields.get("cxns") ?? []).filter((t) => t.length >= 2)) {
    if (!docCxns.has(doc)) docCxns.set(doc, []);
    docCxns.get(doc)!.push(cxn);
  }
  let chosenDoc: string | undefined;
  let chosenPts: string[] = [];
  let chosenCxns: Array<{ atom: string; src: string; dst: string }> = [];
  for (const doc of Array.from(docCxns.keys()).sort(cmpAscii)) {
    const pts = Array.from(new Set(docPts.get(doc) ?? [])).sort(cmpAscii);
    const ptSet = new Set(pts);
    const cxns = Array.from(new Set(docCxns.get(doc) ?? []))
      .sort(cmpAscii)
      .map((atom) => ({
        atom,
        src: inst.lookup("src", atom),
        dst: inst.lookup("dst", atom),
      }));
    if (cxns.some((c) => !ptSet.has(c.src))) {
      chosenDoc = doc;
      chosenPts = pts;
      chosenCxns = cxns;
      break;
    }
  }
  if (!chosenDoc) {
    throw new Error("expected SmartArt DgmDoc with dangling DgmCxn.src");
  }
  const guidFor = (idx: number) => `{00000000-0000-0000-0000-${String(idx + 1).padStart(12, "0")}}`;
  const allAtoms = Array.from(
    new Set([...chosenPts, ...chosenCxns.flatMap((c) => [c.src, c.dst])])
  ).sort(cmpAscii);
  const ptGuid = new Map<string, string>(allAtoms.map((a, idx) => [a, guidFor(idx)]));
  const ptsXml = chosenPts.map((p) => `    <dgm:pt modelId="${ptGuid.get(p)}" type="node"/>`).join("\n");
  const cxnsXml = chosenCxns
    .map(
      (c, idx) =>
        `    <dgm:cxn modelId="{11111111-0000-0000-0000-${String(idx + 1).padStart(12, "0")}}" ` +
        `type="parOf" srcId="${ptGuid.get(c.src)}" destId="${ptGuid.get(c.dst)}" srcOrd="0" destOrd="0"/>`
    )
    .join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>\n' +
    '  <Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>\n' +
    '  <Override PartName="/ppt/diagrams/data1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.diagramData+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/_rels/presentation.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/presentation.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/>\n' +
    "</p:presentation>";
  pkg["ppt/slides/_rels/slide1.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/diagramData" Target="../diagrams/data1.xml"/>\n' +
    "</Relationships>";
  pkg["ppt/slides/slide1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" ' +
    'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
    'xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram">\n' +
    '  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>\n' +
    '    <p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="2" name="Diagram"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>' +
    '<p:xfrm><a:off x="0" y="0"/><a:ext cx="4572000" cy="3429000"/></p:xfrm>' +
    '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/diagram"><dgm:relIds r:dm="rId1"/></a:graphicData></a:graphic>' +
    '</p:graphicFrame>\n' +
    "  </p:spTree></p:cSld>\n" +
    "</p:sld>";
  pkg["ppt/diagrams/data1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<dgm:dataModel xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram">\n' +
    `  <dgm:ptLst>\n${ptsXml}\n  </dgm:ptLst>\n` +
    `  <dgm:cxnLst>\n${cxnsXml}\n  </dgm:cxnLst>\n` +
    "</dgm:dataModel>";
  const outPath = join(PPTX_OUT_DIR, "alloy-dgm-dangling-cxn.pptx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildBadCellMetadataFromInstance(inst: Instance): string {
  const wbMetas = new Map<string, Set<string>>();
  for (const [wb, meta] of (inst.fields.get("metas") ?? []).filter((t) => t.length >= 2)) {
    if (!wbMetas.has(wb)) wbMetas.set(wb, new Set());
    wbMetas.get(wb)!.add(meta);
  }
  const wbCells = new Map<string, string[]>();
  for (const [wb, cell] of (inst.fields.get("cells") ?? []).filter((t) => t.length >= 2)) {
    if (!wbCells.has(wb)) wbCells.set(wb, []);
    wbCells.get(wb)!.push(cell);
  }
  const cellCm = new Map<string, string>();
  for (const [cell, meta] of (inst.fields.get("cm") ?? []).filter((t) => t.length >= 2)) {
    cellCm.set(cell, meta);
  }
  let chosenMetas: string[] = [];
  let badCellFound = false;
  for (const wb of Array.from(wbCells.keys()).sort(cmpAscii)) {
    const metas = wbMetas.get(wb) ?? new Set<string>();
    const cells = wbCells.get(wb) ?? [];
    if (cells.some((c) => cellCm.has(c) && !metas.has(cellCm.get(c)!))) {
      chosenMetas = Array.from(metas).sort(cmpAscii);
      badCellFound = true;
      break;
    }
  }
  if (!badCellFound) {
    throw new Error("expected Workbook cell with cm referencing missing CellMeta");
  }
  const metaCount = chosenMetas.length;
  const badCmIdx = metaCount + 1;
  const bkXml = chosenMetas.map((_, idx) => `    <bk><rc t="1" v="${idx}"/></bk>`).join("\n");
  const pkg: Record<string, string> = {};
  pkg["[Content_Types].xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n' +
    '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\n' +
    '  <Override PartName="/xl/metadata.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml"/>\n' +
    "</Types>";
  pkg["_rels/.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n' +
    "</Relationships>";
  pkg["xl/_rels/workbook.xml.rels"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\n' +
    '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata" Target="metadata.xml"/>\n' +
    "</Relationships>";
  pkg["xl/workbook.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n' +
    '  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>\n' +
    "</workbook>";
  pkg["xl/metadata.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<metadata xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:xlrd="http://schemas.microsoft.com/office/spreadsheetml/2017/richdata">\n' +
    '  <metadataTypes count="1"><metadataType name="XLDAPR" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1" cellMeta="1"/></metadataTypes>\n' +
    `  <cellMetadata count="${metaCount}">\n${bkXml}\n  </cellMetadata>\n` +
    "</metadata>";
  pkg["xl/worksheets/sheet1.xml"] =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n' +
    `  <sheetData><row r="1"><c r="A1" cm="${badCmIdx}"><f t="array" ref="A1:A1">_xlfn.UNIQUE(B1)</f><v>1</v></c></row></sheetData>\n` +
    "</worksheet>";
  const outPath = join(XLSX_OUT_DIR, "alloy-bad-cell-metadata.xlsx");
  writeDeterministicPkg(outPath, pkg);
  return outPath;
}

function buildDanglingParaIdFromInstance(inst: Instance): string {
  const comments = [...(inst.atoms.get("Comment") ?? [])]
    .sort(cmpAscii)
    .map((atom, idx) => ({ atom, id: idx, paraAtom: inst.lookup("paraId", atom) }));
  const commentParaSet = new Set(comments.map((c) => c.paraAtom));
  const commentExs = [...(inst.atoms.get("CommentEx") ?? [])]
    .sort(cmpAscii)
    .map((atom) => ({ atom, paraAtom: inst.lookup("paraId", atom) }));
  if (!commentExs.some((e) => !commentParaSet.has(e.paraAtom))) {
    throw new Error("expected CommentEx with paraId absent from Comment atoms");
  }
  const doneSet = new Set((inst.fields.get("done") ?? []).filter((t) => t.length >= 2).map((t) => t[1]));
  const parentMap = new Map<string, string>();
  for (const [child, par] of (inst.fields.get("parent") ?? []).filter((t) => t.length >= 2)) {
    parentMap.set(child, par);
  }
  const allParaAtoms = Array.from(
    new Set([...comments.map((c) => c.paraAtom), ...commentExs.map((e) => e.paraAtom)])
  ).sort(cmpAscii);
  const hexOfPara = new Map<string, string>(
    allParaAtoms.map((p, idx) => [p, (idx + 1).toString(16).toUpperCase().padStart(8, "0")])
  );
  const exParaByAtom = new Map<string, string>(commentExs.map((e) => [e.atom, hexOfPara.get(e.paraAtom)!]));
  const commentsXml = comments
    .map(
      (c) =>
        `  <w:comment w:id="${c.id}" w:author="Reviewer"><w:p w14:paraId="${hexOfPara.get(c.paraAtom)}"><w:r><w:t>Comment ${c.id}</w:t></w:r></w:p></w:comment>`
    )
    .join("\n");
  const commentsExXml = commentExs
    .map((e) => {
      const pid = exParaByAtom.get(e.atom)!;
      const parAtom = parentMap.get(e.atom);
      const parAttr = parAtom && exParaByAtom.has(parAtom) ? ` w15:paraIdParent="${exParaByAtom.get(parAtom)}"` : "";
      const doneAttr = doneSet.has(e.atom) ? "1" : "0";
      return `  <w15:commentEx w15:paraId="${pid}"${parAttr} w15:done="${doneAttr}"/>`;
    })
    .join("\n");
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>
  <Override PartName="/word/commentsExtended.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.commentsExtended+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;
  const docRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n' +
    '  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>\n' +
    '  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/office/2011/relationships/commentsExtended" Target="commentsExtended.xml"/>\n' +
    "</Relationships>";
  const commentRefs = comments
    .map((c) => `<w:commentRangeStart w:id="${c.id}"/><w:commentRangeEnd w:id="${c.id}"/><w:r><w:commentReference w:id="${c.id}"/></w:r>`)
    .join("");
  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    `  <w:body><w:p><w:r><w:t>dangling commentEx paraId</w:t></w:r>${commentRefs}</w:p><w:sectPr/></w:body>\n` +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-dangling-comment-paraid.docx"), docXml, {
    docRels,
    contentTypes,
    extraParts: {
      "word/comments.xml":
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
        'xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml">\n' +
        `${commentsXml}\n</w:comments>`,
      "word/commentsExtended.xml":
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<w15:commentsEx xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml">\n' +
        `${commentsExXml}\n</w15:commentsEx>`,
    },
  });
}

function buildDanglingBindingFromInstance(inst: Instance): string {
  const spellingNorm = new Map<string, string>();
  for (const [gs, itemId] of (inst.fields.get("norm") ?? []).filter((t) => t.length >= 2)) {
    spellingNorm.set(gs, itemId);
  }
  const items = [...(inst.atoms.get("CustomXmlItem") ?? [])]
    .sort(cmpAscii)
    .map((atom) => {
      const gs = inst.lookup("itemID", atom);
      return { atom, normId: spellingNorm.get(gs) ?? gs };
    });
  const itemNormSet = new Set(items.map((i) => i.normId));
  const bindings = (inst.fields.get("storeItemID") ?? [])
    .filter((t) => t.length >= 2)
    .map(([sdt, gs]) => ({ sdt, normId: spellingNorm.get(gs) ?? gs }))
    .sort((a, b) => cmpAscii(a.sdt, b.sdt));
  if (!bindings.some((b) => !itemNormSet.has(b.normId))) {
    throw new Error("expected SdtBinding with dangling storeItemID");
  }
  const allNormIds = Array.from(new Set([...items.map((i) => i.normId), ...bindings.map((b) => b.normId)])).sort(cmpAscii);
  const guidOf = new Map<string, string>(
    allNormIds.map((nid, idx) => [nid, `{11111111-1111-1111-1111-${String(idx + 1).padStart(12, "0")}}`])
  );
  const extraParts: Record<string, string> = {};
  const ctOverrides = [
    '  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>',
    '  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>',
    '  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>',
  ];
  const docRels = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
  ];
  items.forEach((it, idx) => {
    const n = idx + 1;
    const gid = guidOf.get(it.normId)!;
    extraParts[`customXml/item${n}.xml`] = '<?xml version="1.0" encoding="UTF-8"?><root><val>ok</val></root>';
    extraParts[`customXml/itemProps${n}.xml`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n' +
      `<ds:datastoreItem ds:itemID="${gid}" xmlns:ds="http://schemas.openxmlformats.org/officeDocument/2006/customXml"/>`;
    extraParts[`customXml/_rels/item${n}.xml.rels`] =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
      `  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXmlProps" Target="itemProps${n}.xml"/>\n` +
      "</Relationships>";
    ctOverrides.push(
      `  <Override PartName="/customXml/itemProps${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.customXmlProperties+xml"/>`
    );
    docRels.push(
      `  <Relationship Id="rId${n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" Target="../customXml/item${n}.xml"/>`
    );
  });
  docRels.push("</Relationships>");
  const contentTypes =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
    '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
    '  <Default Extension="xml" ContentType="application/xml"/>\n' +
    `${ctOverrides.join("\n")}\n` +
    "</Types>";
  const sdtsXml = bindings
    .map(
      (b, idx) =>
        `  <w:sdt><w:sdtPr><w:dataBinding w:xpath="/root/val" w:storeItemID="${guidOf.get(b.normId)}"/></w:sdtPr>` +
        `<w:sdtContent><w:p><w:r><w:t>Bound ${idx + 1}</w:t></w:r></w:p></w:sdtContent></w:sdt>`
    )
    .join("\n");
  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n' +
    `  <w:body>\n${sdtsXml}\n    <w:sectPr/>\n  </w:body>\n` +
    "</w:document>";
  return writeDocx(join(OUT_DIR, "alloy-dangling-customxml-binding.docx"), docXml, {
    docRels: docRels.join("\n"),
    extraParts,
    contentTypes,
  });
}

function isAlloyTrue(atom: string): boolean {
  const b = base(atom);
  return b === "True" || b.endsWith("/True");
}

function buildPdfTrailingBytesOutsideByteRangeFromInstance(inst: Instance): string {
  const sigs = [...(inst.atoms.get("Signature") ?? [])].sort(cmpAscii);
  const badSig = sigs.find((s) => isAlloyTrue(inst.lookup("hasTrailingUncoveredBytes", s)));
  if (!badSig) {
    throw new Error(`expected Signature with hasTrailingUncoveredBytes=True, got ${JSON.stringify(sigs)}`);
  }
  const buf = buildPdf({
    version: "1.7",
    rootId: 1,
    objects: [
      { id: 1, body: "<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [4 0 R] /SigFlags 3 >> >>" },
      { id: 2, body: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>" },
      { id: 3, body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Annots [4 0 R] >>" },
      { id: 4, body: "<< /Type /Annot /Subtype /Widget /FT /Sig /T (Sig1) /Rect [72 680 220 710] /V 5 0 R /P 3 0 R >>" },
      {
        id: 5,
        body: "<< /Type /Sig /Filter /Adobe.PPKLite /SubFilter /ETSI.CAdES.detached /ByteRange [0 120 154 40] /Contents <00000000000000000000000000000000> >>",
      },
    ],
  });
  return writeAlloyPdf("alloy-pdf-trailing-byterange.pdf", buf);
}

function buildOdfEncryptedMimetypeFromInstance(inst: Instance): string {
  const entryAtoms = (inst.fields.get("entries") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => t[1])
    .sort(cmpAscii);
  const encMap = new Map<string, string>();
  for (const [fe, ed] of (inst.fields.get("encData") ?? []).filter((t) => t.length >= 2)) {
    encMap.set(fe, ed);
  }
  const parsed = entryAtoms.map((fe) => ({
    fe,
    path: base(inst.lookup("path", fe)),
    ed: encMap.get(fe),
  }));
  const bad = parsed.find((p) => p.path === "Mimetype" && p.ed);
  if (!bad || !bad.ed) {
    throw new Error(`expected encrypted Mimetype FileEntry: ${JSON.stringify(parsed)}`);
  }
  for (const req of ["hasChecksum", "hasAlgorithm", "hasKeyDerivation", "hasStartKeyGen"]) {
    if (!isAlloyTrue(inst.lookup(req, bad.ed))) {
      throw new Error(`expected ${req}=True on encrypted Mimetype EncryptionData`);
    }
  }
  const mediaType = "application/vnd.oasis.opendocument.text";
  const encBlock =
    '    <manifest:encryption-data manifest:checksum-type="SHA1/1K" manifest:checksum="AAAAAAAAAAAAAAAAAAAAAAAAAAA=">\n' +
    '      <manifest:algorithm manifest:algorithm-name="http://www.w3.org/2001/04/xmlenc#aes256-cbc" manifest:initialisation-vector="AAAAAAAAAAAAAAAAAAAAAA=="/>\n' +
    '      <manifest:start-key-generation manifest:start-key-generation-name="http://www.w3.org/2000/09/xmldsig#sha256" manifest:key-size="32"/>\n' +
    '      <manifest:key-derivation manifest:key-derivation-name="PBKDF2" manifest:salt="AAAAAAAAAAAAAAAAAAAAAA==" manifest:iteration-count="100000" manifest:key-size="32"/>\n' +
    "    </manifest:encryption-data>";
  const manifestLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">',
    `  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="${mediaType}"/>`,
    `  <manifest:file-entry manifest:full-path="mimetype" manifest:media-type="${mediaType}">`,
    encBlock,
    "  </manifest:file-entry>",
    '  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>',
    "</manifest:manifest>",
  ];
  const contentXml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.3">\n' +
    "  <office:body><office:text><text:p>Encrypted mimetype violation</text:p></office:text></office:body>\n" +
    "</office:document-content>";
  const entries: ZipWriteEntry[] = [
    { name: "mimetype", data: Buffer.from(mediaType, "ascii"), store: true },
    { name: "META-INF/manifest.xml", data: manifestLines.join("\n") },
    { name: "content.xml", data: contentXml },
  ];
  const outPath = join(ODT_OUT_DIR, "alloy-odf-encrypted-mimetype.odt");
  writeZip(outPath, entries, [1980, 1, 1, 0, 0, 0]);
  return outPath;
}

const ODF_STYLE_FAMILIES: Record<string, string> = {
  ParagraphFamily: "paragraph",
  TextFamily: "text",
  TableCellFamily: "table-cell",
};

function buildOdfCyclicParentStyleFromInstance(inst: Instance): string {
  const styles = [...(inst.atoms.get("Style") ?? [])].sort(cmpAscii);
  const parentOf = new Map<string, string>();
  for (const [s, p] of (inst.fields.get("parent") ?? []).filter((t) => t.length >= 2)) {
    parentOf.set(s, p);
  }
  let cyclicAtom: string | undefined;
  for (const start of styles) {
    const seen = new Set<string>();
    let cur: string | undefined = start;
    while (cur) {
      if (seen.has(cur)) {
        cyclicAtom = cur;
        break;
      }
      seen.add(cur);
      cur = parentOf.get(cur);
    }
    if (cyclicAtom) break;
  }
  if (!cyclicAtom) {
    throw new Error("expected cyclic ODF Style parent-style-name chain");
  }
  const nameOf = new Map<string, string>(styles.map((s, idx) => [s, `AlloyStyle${idx + 1}`]));
  const stylesXmlEntries = styles
    .map((s) => {
      const fam = ODF_STYLE_FAMILIES[base(inst.lookup("family", s))] ?? "paragraph";
      const par = parentOf.get(s);
      const parAttr = par && nameOf.has(par) ? ` style:parent-style-name="${nameOf.get(par)}"` : "";
      return `    <style:style style:name="${nameOf.get(s)}" style:family="${fam}"${parAttr}/>`;
    })
    .join("\n");
  const stylesXml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" ' +
    'xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" office:version="1.3">\n' +
    `  <office:styles>\n${stylesXmlEntries}\n  </office:styles>\n` +
    "</office:document-styles>";
  const contentXml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" ' +
    'xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.3">\n' +
    `  <office:body><office:text><text:p text:style-name="${nameOf.get(cyclicAtom)}">Cyclic ODF parent style</text:p></office:text></office:body>\n` +
    "</office:document-content>";
  writeOdfPkg(ODT_OUT_DIR, "alloy-odf-cyclic-parent-style.odt", "application/vnd.oasis.opendocument.text", {
    "content.xml": { payload: contentXml, mime: "text/xml" },
    "styles.xml": { payload: stylesXml, mime: "text/xml" },
  });
  return join(ODT_OUT_DIR, "alloy-odf-cyclic-parent-style.odt");
}

function buildPdfDanglingParentTreeFromInstance(inst: Instance): string {
  const rootElems = new Set(
    (inst.fields.get("elems") ?? []).filter((t) => t.length >= 2).map((t) => t[1])
  );
  const pages = [...(inst.atoms.get("Page") ?? [])]
    .sort(cmpAscii)
    .map((p) => Number.parseInt(inst.lookup("structParents", p), 10));
  const entryAtoms = (inst.fields.get("entries") ?? [])
    .filter((t) => t.length >= 2)
    .map((t) => t[1])
    .sort(cmpAscii);
  const targetsByEntry = new Map<string, string[]>();
  for (const [entry, se] of (inst.fields.get("targets") ?? []).filter((t) => t.length >= 2)) {
    if (!targetsByEntry.has(entry)) targetsByEntry.set(entry, []);
    targetsByEntry.get(entry)!.push(se);
  }
  const entries = entryAtoms.map((e) => ({
    key: Number.parseInt(inst.lookup("key", e), 10),
    targets: (targetsByEntry.get(e) ?? []).sort(cmpAscii),
  }));
  const hasDangling = entries.some((e) => e.targets.some((se) => !rootElems.has(se)));
  if (pages.length === 0 || rootElems.size === 0 || !hasDangling) {
    throw new Error("expected dangling StructElem reference in PDF /ParentTree");
  }
  const sortedElems = Array.from(rootElems).sort(cmpAscii);
  let nextObjId = 3;
  const pageIds = pages.map(() => nextObjId++);
  const elemObjId = new Map<string, number>(sortedElems.map((se) => [se, nextObjId++]));
  const structRootId = nextObjId++;
  const danglingObjId = nextObjId + 50;

  const objects: Array<{ id: number; body: string }> = [
    { id: 1, body: `<< /Type /Catalog /Pages 2 0 R /MarkInfo << /Marked true >> /StructTreeRoot ${structRootId} 0 R >>` },
    { id: 2, body: `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>` },
  ];
  pages.forEach((spKey, idx) => {
    objects.push({
      id: pageIds[idx],
      body: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /StructParents ${spKey} >>`,
    });
  });
  for (const se of sortedElems) {
    objects.push({
      id: elemObjId.get(se)!,
      body: `<< /Type /StructElem /S /P /P ${structRootId} 0 R >>`,
    });
  }
  const numsStr = entries
    .sort((a, b) => a.key - b.key)
    .map((e) => {
      const refs = e.targets.map((se) => `${elemObjId.get(se) ?? danglingObjId} 0 R`).join(" ");
      return `${e.key} [${refs}]`;
    })
    .join(" ");
  objects.push({
    id: structRootId,
    body: `<< /Type /StructTreeRoot /K [${sortedElems.map((se) => `${elemObjId.get(se)} 0 R`).join(" ")}] /ParentTree << /Nums [${numsStr}] >> >>`,
  });
  const buf = buildPdf({ version: "1.7", rootId: 1, objects });
  return writeAlloyPdf("alloy-pdf-dangling-parent-tree.pdf", buf);
}

const BUILDERS: Array<[string, string, (inst: Instance) => string]> = [
  ["packaging.als", "corpus_duplicateRelIds", buildDupRelidsFromInstance],
  ["bookmarks.als", "corpus_lonelyStart", buildLonelyBookmarkFromInstance],
  ["sections.als", "corpus_missingHeaderTarget", buildMissingHeaderTargetFromInstance],
  ["notes.als", "corpus_danglingFootnoteRef", buildDanglingFootnoteFromInstance],
  ["comments.als", "corpus_danglingCommentRef", buildDanglingCommentFromInstance],
  ["fonts.als", "corpus_missingThemePart", buildMissingThemeFromInstance],
  ["spreadsheets.als", "corpus_badSharedStringIndex", buildBadSstIndexFromInstance],
  ["presentations.als", "corpus_danglingSlideTarget", buildDanglingSlideFromInstance],
  ["charts.als", "corpus_danglingChartPart", buildDanglingChartFromInstance],
  ["encryption.als", "corpus_traversalPartPath", buildTraversalPartFromInstance],
  ["markup_compat.als", "corpus_dupFallback", buildDupFallbackFromInstance],
  ["slide_links.als", "corpus_danglingSlideJump", buildDanglingSlideJumpFromInstance],
  ["sheet_comments.als", "corpus_badCommentAuthorId", buildBadCommentAuthorFromInstance],
  ["slide_masters.als", "corpus_danglingSlideLayout", buildMissingSlideLayoutFromInstance],
  ["pivot_caches.als", "corpus_missingPivotCache", buildMissingPivotCacheFromInstance],
  ["sdt_controls.als", "corpus_duplicateSdtId", buildDupSdtIdFromInstance],
  ["sheet_outlines.als", "corpus_invalidOutlineLevel", buildInvalidOutlineLevelFromInstance],
  ["slide_comments.als", "corpus_badSlideCommentAuthor", buildBadSlideCommentAuthorFromInstance],
  ["sheet_breaks.als", "corpus_invalidBreakSpan", buildInvalidBreakSpanFromInstance],
  ["slide_connectors.als", "corpus_danglingConnector", buildDanglingConnectorFromInstance],
  ["numbering.als", "corpus_danglingAbstractNum", buildDanglingAbstractNumFromInstance],
  ["styles.als", "corpus_danglingBasedOn", buildDanglingBasedOnFromInstance],
  ["sheet_styles.als", "corpus_badCellXfIndex", buildBadCellXfIndexFromInstance],
  ["sheet_merges.als", "corpus_overlappingMerges", buildOverlappingMergesFromInstance],
  ["slide_tables.als", "corpus_mismatchedTblGrid", buildMismatchedTblGridFromInstance],
  ["word_tables.als", "corpus_tableGridOverflow", buildTableGridOverflowFromInstance],
  ["sheet_tables.als", "corpus_dupTableColumnId", buildDupTableColumnIdFromInstance],
  ["odf_manifest.als", "corpus_odfMissingManifest", buildOdfMissingManifestFromInstance],
  ["fields.als", "corpus_unclosedField", buildUnclosedFieldFromInstance],
  ["drawings.als", "corpus_danglingBlip", buildDanglingBlipFromInstance],
  ["theme_colors.als", "corpus_missingClrMapSlot", buildMissingClrMapSlotFromInstance],
  ["math_delims.als", "corpus_emptyOmmlFrac", buildEmptyOmmlFracFromInstance],
  ["pdf_xref.als", "corpus_pdfBadXref", buildPdfBadXrefFromInstance],
  ["pdf_pagetree.als", "corpus_pdfCyclicPages", buildPdfCyclicPagesFromInstance],
  ["pdf_resources.als", "corpus_pdfDanglingResource", buildPdfDanglingResourceFromInstance],
  ["pdf_encrypt.als", "corpus_pdfInvalidEncrypt", buildPdfInvalidEncryptFromInstance],
  ["pdf_ocg.als", "corpus_pdfDanglingOcg", buildPdfDanglingOcgFromInstance],
  ["pdf_struct_tree.als", "corpus_pdfDanglingStruct", buildPdfDanglingStructFromInstance],
  ["pdf_acroform.als", "corpus_pdfOrphanWidget", buildPdfOrphanWidgetFromInstance],
  ["pdf_annot_popup.als", "corpus_pdfDanglingPopup", buildPdfDanglingPopupFromInstance],
  ["pdf_form_ap.als", "corpus_pdfBadWidgetApState", buildPdfBadWidgetApStateFromInstance],
  ["vml_drawings.als", "corpus_vmlDanglingImg", buildVmlDanglingImgFromInstance],
  ["smartart_diagrams.als", "corpus_dgmDanglingCxn", buildDgmDanglingCxnFromInstance],
  ["sml_dynamic_arrays.als", "corpus_badCellMetadata", buildBadCellMetadataFromInstance],
  ["wml_comments_ext.als", "corpus_danglingParaId", buildDanglingParaIdFromInstance],
  ["wml_customxml.als", "corpus_danglingBinding", buildDanglingBindingFromInstance],
  ["pdf_signature_byterange.als", "corpus_pdfTrailingBytesOutsideByteRange", buildPdfTrailingBytesOutsideByteRangeFromInstance],
  ["odf_manifest_crypto.als", "corpus_odfEncryptedMimetype", buildOdfEncryptedMimetypeFromInstance],
  ["odf_style_cycles.als", "corpus_odfCyclicParentStyle", buildOdfCyclicParentStyleFromInstance],
  ["pdf_struct_parent_tree.als", "corpus_pdfDanglingParentTree", buildPdfDanglingParentTreeFromInstance],
];

async function main(): Promise<number> {
  const written: string[] = [];
  for (const [als, command, builder] of BUILDERS) {
    try {
      const path = builder(await runAlloy(als, command));
      written.push(path);
      console.log(`SAT ${command} -> ${path}`);
    } catch (err) {
      console.error(`FAIL ${command} (${als}): ${err instanceof Error ? err.message : String(err)}`);
      return 1;
    }
  }
  console.log(`wrote ${written.length} alloy corpus fixtures`);
  return 0;
}

main().then((c) => process.exit(c));
