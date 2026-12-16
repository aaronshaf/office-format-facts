import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeDeterministicPkg, writeOdfPkg } from "./lib/pkg.js";
import { validateSchema } from "./lib/schema.js";
import { parseXml } from "./lib/xml.js";
import { readZip, writeZip } from "./lib/zip.js";
import { extractDocxParagraphs, extractOdtParagraphs, extractXlsxSheets } from "./reference-text.js";
import { parseSimilarityFiles } from "./similarity-gate.js";
import { buildAlloyTraces, buildConformanceTraces, validateTraceabilityMappings } from "./lib/traceability.js";
import { formatFactJsonl, queryFacts, type QueryableFact } from "./query-facts.js";
import {
  buildSpecCoverageReport,
  extractCitedSections,
  parseGateTextSections,
  twoLevelKey,
} from "./spec-coverage-report.js";
import {
  classifyIworkPackage,
  decodeIwaChunkHeader,
  decodeVarint,
  decompressRawSnappy,
} from "./inspect-iwork.js";

test("traceability maps every conformance suite and Alloy model to real fact sets", () => {
  validateTraceabilityMappings();
  const suites = buildConformanceTraces();
  const alloy = buildAlloyTraces();
  assert.equal(suites.length, 58);
  assert.equal(alloy.length, 50);
  for (const s of suites) {
    assert.ok(s.factSets.length > 0, `suite ${s.file} unmapped`);
  }
  for (const m of alloy) {
    assert.ok(m.factSets.length > 0, `alloy ${m.file} unmapped`);
  }
});

test("similarity-gate --files / --only / positional filters parse without triggering a full scan", () => {
  assert.equal(parseSimilarityFiles([]), null);
  assert.deepEqual(parseSimilarityFiles(["--files", "facts/vml-shapes-drawings.json"]), [
    "facts/vml-shapes-drawings.json",
  ]);
  assert.deepEqual(parseSimilarityFiles(["--files", "facts/a.json,facts/b.json"]), [
    "facts/a.json",
    "facts/b.json",
  ]);
  assert.deepEqual(parseSimilarityFiles(["--only", "pages/x.md", "facts/y.json"]), [
    "pages/x.md",
    "facts/y.json",
  ]);
  assert.deepEqual(parseSimilarityFiles(["facts/a.json"]), ["facts/a.json"]);
  assert.deepEqual(parseSimilarityFiles(["--files"]), []);
});

test("zip writer is deterministic and round-trips stored + deflated entries", () => {
  const tmp = mkdtempSync(join(tmpdir(), "off-fmt-zip-test-"));
  try {
    const p1 = join(tmp, "a.zip");
    const p2 = join(tmp, "b.zip");
    const entries = [
      { name: "mimetype", data: "application/vnd.oasis.opendocument.text", store: true },
      { name: "content.xml", data: "<root>hello &amp; world</root>" },
    ];
    writeZip(p1, entries);
    writeZip(p2, entries);
    assert.deepEqual(readFileSync(p1), readFileSync(p2));

    const map = readZip(p1);
    assert.equal(map.get("mimetype")?.toString("utf8"), "application/vnd.oasis.opendocument.text");
    assert.equal(map.get("content.xml")?.toString("utf8"), "<root>hello &amp; world</root>");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("xml parser resolves default and prefixed namespaces without applying default xmlns to attributes", () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="urn:wml" xmlns="urn:def">
  <body id="1"><w:t xml:space="preserve">Hi &amp; bye</w:t> tail</body>
</w:document>`;
  const root = parseXml(xml);
  assert.equal(root.tag, "{urn:wml}document");
  const body = root.find("{urn:def}body");
  assert.ok(body);
  assert.equal(body.attrib.id, "1");
  const t = body.find("{urn:wml}t");
  assert.ok(t);
  assert.equal(t.get("{http://www.w3.org/XML/1998/namespace}space"), "preserve");
  assert.equal(t.text, "Hi & bye");
  assert.equal(t.tail, " tail");
});

test("schema validator enforces required fields, enums, $ref, and additionalProperties=false", () => {
  const schema = {
    $defs: {
      item: {
        type: "object",
        required: ["id"],
        properties: { id: { type: "string", pattern: "^[a-z]+\\.[a-z]+$" } },
        additionalProperties: false,
      },
    },
    type: "object",
    required: ["items"],
    properties: { items: { type: "array", minItems: 1, items: { $ref: "#/$defs/item" } } },
    additionalProperties: false,
  };
  validateSchema({ items: [{ id: "wml.test" }] }, schema);
  assert.throws(() => validateSchema({ items: [{ id: "wml.test", extraProp: "bad" }] }, schema));
  assert.throws(() => validateSchema({ items: [] }, schema));
});

test("xml parser handles comments, CDATA sections, numeric character refs, and self-closing tags", () => {
  const xml = `<?xml version="1.0"?>
<root><!-- ignore comment --><val><![CDATA[a < b & c]]></val><ent>&#65;&#x42;</ent><empty k="v"/></root>`;
  const root = parseXml(xml);
  assert.equal(root.tag, "root");
  assert.equal(root.find("val")?.text, "a < b & c");
  assert.equal(root.find("ent")?.text, "AB");
  const empty = root.find("empty");
  assert.ok(empty);
  assert.equal(empty.attrib.k, "v");
  assert.equal(empty.text, "");
  assert.equal(empty.children.length, 0);
});

test("zip reader rejects corrupted stored entry payload with CRC-32 mismatch", () => {
  const tmp = mkdtempSync(join(tmpdir(), "off-fmt-crc-test-"));
  try {
    const p = join(tmp, "corrupt.zip");
    writeZip(p, [{ name: "mimetype", data: "application/vnd.oasis.opendocument.text", store: true }]);
    const raw = Buffer.from(readFileSync(p));
    const idx = raw.toString("latin1").indexOf("oasis");
    assert.ok(idx >= 0);
    raw[idx] ^= 0xff;
    assert.throws(() => readZip(raw), /CRC-32 mismatch/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("reference-text resolves MCE AlternateContent, ODF process-content, and shared formula A1 shifts cleanly", () => {
  const tmp = mkdtempSync(join(tmpdir(), "off-fmt-ref-test-"));
  try {
    const docxPath = join(tmp, "mce.docx");
    writeDeterministicPkg(docxPath, {
      "word/document.xml": `<?xml version="1.0"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
  xmlns:wps="urn:wps" xmlns:ext99="urn:ext99" mc:Ignorable="wps ext99">
  <w:body>
    <w:p><mc:AlternateContent><mc:Choice Requires="wps"><w:r><w:t>Chosen</w:t></w:r></mc:Choice><mc:Fallback><w:r><w:t>WrongFallback</w:t></w:r></mc:Fallback></mc:AlternateContent></w:p>
    <w:p><mc:AlternateContent><mc:Choice Requires="ext99"><w:r><w:t>SkippedChoice</w:t></w:r></mc:Choice><mc:Fallback><w:r><w:t>PickedFallback</w:t></w:r></mc:Fallback></mc:AlternateContent></w:p>
  </w:body>
</w:document>`,
    });
    assert.deepEqual(extractDocxParagraphs(docxPath), ["Chosen", "PickedFallback"]);

    writeOdfPkg(tmp, "foreign.odt", "application/vnd.oasis.opendocument.text", {
      "content.xml": {
        mime: "text/xml",
        payload: `<?xml version="1.0"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:ext="urn:example:ext" office:version="1.3">
  <office:body><office:text>
    <text:p>Head</text:p>
    <ext:box office:process-content="false"><text:p>Secret</text:p></ext:box>
    <ext:box office:process-content="true"><text:p>Visible</text:p></ext:box>
  </office:text></office:body>
</office:document-content>`,
      },
    });
    assert.deepEqual(extractOdtParagraphs(join(tmp, "foreign.odt")), ["Head", "Visible"]);

    const xlsxPath = join(tmp, "shift.xlsx");
    writeDeterministicPkg(xlsxPath, {
      "xl/_rels/workbook.xml.rels": `<?xml version="1.0"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`,
      "xl/workbook.xml": `<?xml version="1.0"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>
  <definedNames><definedName name="_xlnm.Print_Area" localSheetId="0">Sheet1!$A$1:$C$3</definedName></definedNames>
</workbook>`,
      "xl/worksheets/sheet1.xml": `<?xml version="1.0"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="2" hidden="1"><c r="D2"><f t="shared" ref="D2:D3" si="0">$B2+C$1</f><v>10</v></c></row>
    <row r="3"><c r="D3"><f t="shared" si="0"/><v>12</v></c></row>
  </sheetData>
</worksheet>`,
    });
    const sheets = extractXlsxSheets(xlsxPath);
    const s1 = sheets.get("Sheet1");
    assert.ok(s1);
    assert.deepEqual(s1.hiddenRows, [2]);
    assert.deepEqual(s1.printRanges, ["A1:C3"]);
    assert.equal(s1.cells.get("3,4")?.formula, "$B3+C$1");

    for (const [fname, date1904Attr, serial, expectedIso] of [
      ["epoch1900.xlsx", "0", "61", "1900-03-01"],
      ["epoch1904.xlsx", "1", "0", "1904-01-01"],
    ] as const) {
      const epPath = join(tmp, fname);
      writeDeterministicPkg(epPath, {
        "xl/_rels/workbook.xml.rels": `<?xml version="1.0"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
        "xl/styles.xml": `<?xml version="1.0"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs>
</styleSheet>`,
        "xl/workbook.xml": `<?xml version="1.0"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <workbookPr date1904="${date1904Attr}"/>
  <sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>
</workbook>`,
        "xl/worksheets/sheet1.xml": `<?xml version="1.0"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData><row r="1"><c r="A1" s="1"><v>${serial}</v></c></row></sheetData>
</worksheet>`,
      });
      const epSheet = extractXlsxSheets(epPath).get("Sheet1")!;
      assert.equal(epSheet.cells.get("1,1")?.valueType, "date");
      assert.equal(epSheet.cells.get("1,1")?.value, expectedIso);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

const QUERY_FIXTURES: QueryableFact[] = [
  {
    fact_set: "pdf-signatures-dss",
    id: "pdf.sig.dict",
    kind: "behavior",
    subject: ["/ByteRange"],
    value: { ByteRange: "four integers" },
    note: "gap framing",
    provenance: [{ spec: "ISO-32000-2", ref: "12.8" }],
    confidence: "spec-stated",
  },
  {
    fact_set: "ole2-cfb-embedded-objects",
    id: "ole2.cfb.headerMagicAndSectorVersions",
    kind: "packaging",
    subject: ["MS-CFB Header"],
    value: { signature_hex: "D0 CF 11 E0 A1 B1 1A E1" },
    provenance: [{ spec: "MS-CFB", ref: "§2.2 Compound File Header" }],
    confidence: "spec-stated",
    needs: "confirm embedded ole in Word",
  },
  {
    fact_set: "opc-packaging",
    id: "opc.container",
    kind: "packaging",
    subject: "OOXML package",
    value: "ZIP archive per OPC",
    provenance: [{ spec: "ECMA-376", ref: "Part 2" }],
    confidence: "spec-stated",
  },
];

test("queryFacts --tag is case-insensitive across id, subject, value, note, provenance", () => {
  const hits = queryFacts(QUERY_FIXTURES, { tag: "/byterange" });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].id, "pdf.sig.dict");
});

test("queryFacts --spec matches provenance[].spec", () => {
  const hits = queryFacts(QUERY_FIXTURES, { spec: "MS-CFB" });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].id, "ole2.cfb.headerMagicAndSectorVersions");
  assert.ok(hits[0].provenance.some((p) => p.spec === "MS-CFB"));
});

test("queryFacts --needs keeps only facts with a non-empty needs field", () => {
  const hits = queryFacts(QUERY_FIXTURES, { needs: true });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].id, "ole2.cfb.headerMagicAndSectorVersions");
  assert.ok(hits[0].needs && hits[0].needs.trim() !== "");
});

test("queryFacts --jsonl output includes fact_set and all fact fields", () => {
  const hits = queryFacts(QUERY_FIXTURES, { spec: "MS-CFB", limit: 2 });
  assert.equal(hits.length, 1);
  const line = formatFactJsonl(hits[0]);
  assert.equal(line.includes("\n"), false);
  const parsed = JSON.parse(line) as QueryableFact;
  assert.equal(parsed.fact_set, "ole2-cfb-embedded-objects");
  assert.equal(parsed.id, "ole2.cfb.headerMagicAndSectorVersions");
  assert.equal(parsed.kind, "packaging");
  assert.equal(parsed.confidence, "spec-stated");
  assert.equal(parsed.needs, "confirm embedded ole in Word");
  assert.deepEqual(parsed.provenance, [{ spec: "MS-CFB", ref: "§2.2 Compound File Header" }]);
});

test("packages/bundle loadBundle, findFactById, searchFacts, listConformanceSuites", async () => {
  const mod = (await import(new URL("../../packages/bundle/index.mjs", import.meta.url).href)) as {
    loadBundle: (path?: string) => {
      counts: { facts: number; conformance_suites: number };
    };
    findFactById: (bundle: unknown, id: string) => { id: string; fact_set: string } | undefined;
    searchFacts: (bundle: unknown, query: string) => Array<{ id: string }>;
    listConformanceSuites: (bundle: unknown) => string[];
  };
  const bundle = mod.loadBundle();
  assert.ok(bundle.counts.facts >= 1834);
  assert.equal(bundle.counts.conformance_suites, 58);
  const suites = mod.listConformanceSuites(bundle);
  assert.equal(suites.length, 58);
  const fact = mod.findFactById(bundle, "opc.container");
  assert.ok(fact);
  assert.equal(fact.id, "opc.container");
  assert.equal(fact.fact_set, "opc-packaging");
  const hits = mod.searchFacts(bundle, "ByteRange");
  assert.ok(hits.length > 0);
});

test("spec-coverage extractCitedSections handles §, Clause, ranges and bare dotted refs", () => {
  assert.deepEqual(extractCitedSections("Part 1 §17.3.1.33 spacing, §12.8.4 tabs"), ["17.3.1.33", "12.8.4"]);
  assert.deepEqual(extractCitedSections("Clause 7.5 and 19.3.1 wording"), ["7.5", "19.3.1"]);
  assert.deepEqual(extractCitedSections("§7.3.8.1–7.3.8.2 stream objects"), ["7.3.8.1", "7.3.8.2"]);
  assert.deepEqual(extractCitedSections("§2.1.1489 w:suppressSpBfAfterPgBrk"), ["2.1.1489"]);
  assert.deepEqual(extractCitedSections("§14 Document, §14.11.5 Output Intents"), ["14", "14.11.5"]);
  assert.deepEqual(extractCitedSections("OASIS-ODF-1.4 Part 3 §19.405 presentation:name"), ["19.405"]);
  assert.deepEqual(extractCitedSections("§12.8.4 and §12.8.4 again"), ["12.8.4"]);
  assert.deepEqual(extractCitedSections("no clause numbers here"), []);
});

test("spec-coverage twoLevelKey reduces clauses to 2-level sections", () => {
  assert.equal(twoLevelKey("17.3.1.33"), "17.3");
  assert.equal(twoLevelKey("18.8"), "18.8");
  assert.equal(twoLevelKey("14"), null);
});

test("spec-coverage parseGateTextSections finds headings and skips ToC leaders and page numbers", () => {
  const text = [
    "17.3.1.33 spacing (Spacing Between Lines and Above/Below Paragraph)................ 246",
    "Some body text mentioning §17.3.1.99 inline.",
    "17.3.1.33",
    "spacing (Spacing Between Lines)",
    "17.3.1.34 contextualSpacing",
    "18.8",
    "Styles",
    "7",
    "Annex A Normative",
    "2008:2.1.600",
  ].join("\n");
  assert.deepEqual(parseGateTextSections(text), ["17.3.1.33", "17.3.1.34", "18.8"]);
});

test("spec-coverage buildSpecCoverageReport computes per-spec coverage and ranked gaps", () => {
  const gate = {
    "ms-oi29500.txt": [
      "2.1.60 Part 1 spacing",
      "2.1.61 Part 1 tabs",
      "2.1.62 more",
      "2.2.1 extra",
      "2.3.1 other",
    ].join("\n"),
  };
  const facts = [
    { id: "a", fact_set: "s", provenance: [{ spec: "MS-OI29500", ref: "§2.1.60 spacing" }] },
    { id: "b", fact_set: "s", provenance: [
      { spec: "MS-OI29500", ref: "§2.1.61" },
      { spec: "ECMA-376", ref: "Part 1 §17.3.1.33" },
    ] },
    { id: "c", fact_set: "s", provenance: [{ spec: "ISO-32000-1", ref: "§7.6 Encryption" }] },
  ];
  const report = buildSpecCoverageReport(facts, gate, { top: 5 });
  const oi = report.specs.find((s) => s.spec === "MS-OI29500");
  assert.ok(oi);
  assert.equal(oi.factCount, 2);
  assert.equal(oi.citationCount, 2);
  assert.equal(oi.discoveredSections, 3); // 2.1, 2.2, 2.3
  assert.equal(oi.citedSections, 1); // only 2.1 is cited
  assert.equal(oi.coveredSections, 1);
  assert.equal(oi.coveragePct, 33.3);
  assert.equal(oi.citedNotInGate, 0);
  assert.deepEqual(oi.topUncovered, [
    { section: "2.2", subClauses: 1 },
    { section: "2.3", subClauses: 1 },
  ]);
  const ecma = report.specs.find((s) => s.spec === "ECMA-376");
  assert.ok(ecma);
  assert.equal(ecma.coveragePct, null);
  assert.equal(ecma.gateFilesPresent.length, 0);
  const iso = report.specs.find((s) => s.spec === "ISO-32000-1");
  assert.equal(iso?.citedSections, 1);
  assert.equal(iso?.discoveredSections, 0);
  assert.equal(report.gateTextAvailable, true);
});

test("spec-coverage report without gate text still counts facts and reports unavailable coverage", () => {
  const report = buildSpecCoverageReport(
    [{ id: "x", provenance: [{ spec: "ECMA-388", ref: "§7.1" }] }],
    {},
  );
  assert.equal(report.gateTextAvailable, false);
  const s = report.specs.find((r) => r.spec === "ECMA-388");
  assert.equal(s?.factCount, 1);
  assert.equal(s?.coveragePct, null);
});

test("decodeIwaChunkHeader reads 4-byte type + 24-bit little-endian length", () => {
  const buf = Uint8Array.from([0x00, 0x15, 0x16, 0x00, 0xff]);
  assert.deepEqual(decodeIwaChunkHeader(buf, 0), { type: 0, length: 0x1615 });
  assert.deepEqual(decodeIwaChunkHeader(Uint8Array.from([0x00, 0x01, 0x00, 0x01]), 0), {
    type: 0,
    length: 0x010001,
  });
  assert.equal(decodeIwaChunkHeader(buf, 2), null);
  assert.equal(decodeIwaChunkHeader(Uint8Array.from([0x00, 0x01]), 0), null);
});

test("decompressRawSnappy decodes literals plus copy-1 and copy-2 offsets", () => {
  const literal = decompressRawSnappy(Uint8Array.from([2, 0x04, 104, 105]));
  assert.equal(Buffer.from(literal).toString("utf8"), "hi");

  const copy1 = decompressRawSnappy(Uint8Array.from([5, 0x00, 97, 0x01, 1]));
  assert.equal(Buffer.from(copy1).toString("utf8"), "aaaaa");

  const hello = [104, 101, 108, 108, 111];
  const copy2 = decompressRawSnappy(Uint8Array.from([10, 0x10, ...hello, 0x12, 5, 0]));
  assert.equal(Buffer.from(copy2).toString("utf8"), "hellohello");
});

test("decodeVarint reads protobuf base-128 integers and rejects truncated input", () => {
  assert.deepEqual(decodeVarint(Uint8Array.from([1]), 0), { value: 1, nextOffset: 1 });
  assert.deepEqual(decodeVarint(Uint8Array.from([0xac, 0x02]), 0), { value: 300, nextOffset: 2 });
  assert.deepEqual(decodeVarint(Uint8Array.from([0xff, 0x01, 0x00]), 0), { value: 255, nextOffset: 2 });
  assert.equal(decodeVarint(Uint8Array.from([0x80]), 0), null);
  assert.equal(decodeVarint(Uint8Array.from([]), 0), null);
});

test("classifyIworkPackage distinguishes IWA, nested Index.zip, XML, encrypted, and unknown packages", () => {
  assert.equal(
    classifyIworkPackage(["Index/Document.iwa", "Index/Metadata.iwa", "preview.jpg"]),
    "iwork-13-iwa"
  );
  assert.equal(
    classifyIworkPackage(["Presentation.key/Index/Tables/Tile.iwa"]),
    "iwork-13-iwa"
  );
  assert.equal(classifyIworkPackage(["Index.zip", "Metadata/Properties.plist"]), "iwork-13-nested-index-zip");
  assert.equal(classifyIworkPackage(["mac.numbers/Index.zip"]), "iwork-13-nested-index-zip");
  assert.equal(classifyIworkPackage(["index.xml", "QuickLook/Thumbnail.jpg"]), "iwork-09-xml");
  assert.equal(classifyIworkPackage(["index.apxl"]), "iwork-09-xml");
  assert.equal(classifyIworkPackage([".iwph", "Index/", "Metadata/"]), "encrypted");
  assert.equal(classifyIworkPackage(["IwEncrypt/Key.plist", "Index.zip"]), "encrypted");
  assert.equal(classifyIworkPackage(["SFUtility/foo", "Metadata/Properties.plist"]), "encrypted");
  assert.equal(classifyIworkPackage(["Metadata/Properties.plist"]), "unknown");
});
