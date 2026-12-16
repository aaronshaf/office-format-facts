import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { auditPdfBuffer } from "./lib/pdf.js";
import { parseXml } from "./lib/xml.js";
import { readZip } from "./lib/zip.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");

const CT_NS = "{http://schemas.openxmlformats.org/package/2006/content-types}";
const REL_NS = "{http://schemas.openxmlformats.org/package/2006/relationships}";
const OFFICE_NS = "{urn:oasis:names:tc:opendocument:xmlns:office:1.0}";
const MAN_NS = "{urn:oasis:names:tc:opendocument:xmlns:manifest:1.0}";

function partExt(name: string): string {
  const base = name.slice(name.lastIndexOf("/") + 1);
  const dot = base.lastIndexOf(".");
  return dot >= 0 ? base.slice(dot + 1).toLowerCase() : "";
}

function isValidOoxmlEntryName(name: string): boolean {
  if (!name || name.startsWith("/") || name.endsWith("/") || name.includes("//")) return false;
  return name.split("/").every((seg) => {
    if (!seg || seg === "." || seg === ".." || seg.endsWith(".")) return false;
    if (/[\s\\#?\x00-\x1f\x7f]/.test(seg) || /%2f|%5c/i.test(seg)) return false;
    return true;
  });
}

function resolveRel(basePart: string, target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  const baseDir = basePart.includes("/") ? basePart.slice(0, basePart.lastIndexOf("/")) : "";
  const combined = baseDir ? `${baseDir}/${target}` : target;
  const out: string[] = [];
  for (const p of combined.split("/")) {
    if (!p || p === ".") continue;
    if (p === "..") out.pop();
    else out.push(p);
  }
  return out.join("/");
}

function auditOoxmlPackage(absPath: string): void {
  const rel = relative(ROOT, absPath);
  const entries = readZip(absPath);
  const lowerSet = new Set(Array.from(entries.keys(), (k) => k.toLowerCase()));
  const ctBuf = entries.get("[Content_Types].xml");
  if (!ctBuf) throw new Error(`${rel}: missing [Content_Types].xml`);
  if (!entries.has("_rels/.rels")) throw new Error(`${rel}: missing _rels/.rels`);

  const ct = parseXml(ctBuf.toString("utf8"));
  const defaults = new Set(ct.findall(`${CT_NS}Default`).map((e) => e.get("Extension").toLowerCase()));
  const overrides = new Set(ct.findall(`${CT_NS}Override`).map((e) => e.get("PartName").toLowerCase()));

  for (const ov of overrides) {
    if (!lowerSet.has(ov.replace(/^\//, ""))) {
      throw new Error(`${rel}: dangling [Content_Types].xml Override '${ov}'`);
    }
  }

  for (const [name, buf] of entries.entries()) {
    if (!isValidOoxmlEntryName(name)) {
      throw new Error(`${rel}: invalid OPC entry name '${name}'`);
    }
    if (name.endsWith(".xml") || name.endsWith(".rels")) {
      parseXml(buf.toString("utf8"));
    }
    if (name === "[Content_Types].xml") continue;
    const partName = `/${name.toLowerCase()}`;
    if (!overrides.has(partName) && !defaults.has(partExt(name))) {
      throw new Error(`${rel}: entry '${name}' has neither Override nor Default content type`);
    }
    if (name.endsWith(".rels")) {
      const rr = parseXml(buf.toString("utf8"));
      const seenIds = new Set<string>();
      let srcPart = "";
      if (name !== "_rels/.rels") {
        const idx = name.lastIndexOf("/_rels/");
        const dirPart = idx >= 0 ? name.slice(0, idx) : "";
        const baseFile = name.slice(name.lastIndexOf("/") + 1).replace(/\.rels$/, "");
        srcPart = dirPart ? `${dirPart}/${baseFile}` : baseFile;
      }
      for (const relEl of rr.findall(`${REL_NS}Relationship`)) {
        const id = relEl.get("Id");
        const tgt = relEl.get("Target");
        const mode = relEl.get("TargetMode");
        if (!id || seenIds.has(id)) {
          throw new Error(`${rel}: duplicate or empty Relationship Id '${id}' in ${name}`);
        }
        seenIds.add(id);
        if (mode === "External") continue;
        const resolved = resolveRel(srcPart, tgt.split("#")[0]);
        if (!lowerSet.has(resolved.toLowerCase())) {
          throw new Error(`${rel}: dangling relationship ${id} -> '${tgt}' (${resolved}) in ${name}`);
        }
      }
    }
  }
}

function auditOdfPackage(absPath: string): void {
  const rel = relative(ROOT, absPath);
  const rawZip = readFileSync(absPath);
  if (rawZip.length < 30 || rawZip.readUInt32LE(0) !== 0x04034b50) {
    throw new Error(`${rel}: invalid ODF local header signature`);
  }
  const method = rawZip.readUInt16LE(8);
  const nameLen = rawZip.readUInt16LE(26);
  const extraLen = rawZip.readUInt16LE(28);
  const firstName = rawZip.toString("utf8", 30, 30 + nameLen);
  if (firstName !== "mimetype" || method !== 0 || extraLen !== 0) {
    throw new Error(
      `${rel}: first ODF ZIP entry must be uncompressed 'mimetype' with extraLen=0 (got '${firstName}', method=${method}, extraLen=${extraLen})`
    );
  }

  const entries = readZip(rawZip);
  const mime = entries.get("mimetype")?.toString("utf8") ?? "";
  if (!mime) throw new Error(`${rel}: empty mimetype`);
  const manBuf = entries.get("META-INF/manifest.xml");
  if (!manBuf) throw new Error(`${rel}: missing META-INF/manifest.xml`);
  const contBuf = entries.get("content.xml");
  if (!contBuf) throw new Error(`${rel}: missing content.xml`);

  for (const [name, buf] of entries.entries()) {
    if (name.endsWith(".xml")) parseXml(buf.toString("utf8"));
  }

  const man = parseXml(manBuf.toString("utf8"));
  const manEntries = new Map<string, string>();
  let rootVersion = "";
  for (const fe of man.findall(`${MAN_NS}file-entry`)) {
    const fp = fe.get(`${MAN_NS}full-path`);
    manEntries.set(fp, fe.get(`${MAN_NS}media-type`));
    if (fp === "/") rootVersion = fe.get(`${MAN_NS}version`);
  }
  if (manEntries.get("/") !== mime) {
    throw new Error(`${rel}: manifest '/' media-type '${manEntries.get("/")}' !== mimetype '${mime}'`);
  }
  const contentVersion = parseXml(contBuf.toString("utf8")).get(`${OFFICE_NS}version`);
  if (!rootVersion || !contentVersion || rootVersion !== contentVersion) {
    throw new Error(`${rel}: ODF version mismatch manifest='${rootVersion}' vs content.xml='${contentVersion}'`);
  }
  for (const name of entries.keys()) {
    if (name === "mimetype" || name.startsWith("META-INF/")) continue;
    if (!manEntries.has(name)) {
      throw new Error(`${rel}: ZIP stream '${name}' missing from META-INF/manifest.xml`);
    }
  }
  for (const fp of manEntries.keys()) {
    if (fp === "/" || fp.endsWith("/")) continue;
    if (!entries.has(fp)) {
      throw new Error(`${rel}: manifest entry '${fp}' missing from ZIP`);
    }
  }
}

function which(cmd: string): string | null {
  const proc = spawnSync("which", [cmd], { timeout: 5000 });
  if (proc.status === 0) {
    const out = proc.stdout.toString("utf8").trim().split("\n")[0];
    return out || null;
  }
  return null;
}

function auditPdfWithQpdf(absPath: string, qpdf: string): void {
  const rel = relative(ROOT, absPath);
  const proc = spawnSync(qpdf, ["--check", absPath], { timeout: 30_000 });
  const status = proc.status;
  // qpdf: 0 = OK, 3 = warnings only, 2 = errors.
  if (status === 0 || status === 3) return;
  const detail = `${proc.stdout.toString("utf8")}${proc.stderr.toString("utf8")}`.trim();
  if (status === 2) {
    throw new Error(`${rel}: qpdf --check reported errors (exit 2)${detail ? `:\n${detail}` : ""}`);
  }
  throw new Error(`${rel}: qpdf --check unexpected exit ${status}${detail ? `:\n${detail}` : ""}`);
}

function auditAlloyPackage(absPath: string): void {
  const rel = relative(ROOT, absPath);
  const entries = readZip(absPath);
  if (entries.size === 0) {
    throw new Error(`${rel}: empty alloy corpus archive`);
  }
  if (absPath.endsWith("alloy-traversal-part.docx")) {
    const hasTraversal = Array.from(entries.keys()).some((k) => k.includes("../"));
    if (!hasTraversal) {
      throw new Error(`${rel}: expected intentional '../' traversal entry`);
    }
  }
}

function main(): void {
  let pairedCount = 0;
  let alloyCount = 0;
  for (const sub of ["docx", "xlsx", "pptx"]) {
    const dir = join(ROOT, "corpus", sub);
    for (const f of readdirSync(dir).sort()) {
      if (!f.endsWith(`.${sub}`)) continue;
      const p = join(dir, f);
      if (f.startsWith("alloy-")) {
        auditAlloyPackage(p);
        alloyCount++;
      } else {
        auditOoxmlPackage(p);
        pairedCount++;
      }
    }
  }
  for (const sub of ["odt", "ods", "odp"]) {
    const dir = join(ROOT, "corpus", sub);
    for (const f of readdirSync(dir).sort()) {
      if (!f.endsWith(`.${sub}`)) continue;
      const p = join(dir, f);
      if (f.startsWith("alloy-")) {
        auditAlloyPackage(p);
        alloyCount++;
      } else {
        auditOdfPackage(p);
        pairedCount++;
      }
    }
  }
  let pdfCount = 0;
  const pdfDir = join(ROOT, "corpus", "pdf");
  const qpdf = which("qpdf");
  if (existsSync(pdfDir)) {
    for (const f of readdirSync(pdfDir).sort()) {
      if (!f.endsWith(".pdf")) continue;
      const p = join(pdfDir, f);
      const buf = readFileSync(p);
      if (f.startsWith("alloy-")) {
        if (buf.length < 5 || !buf.toString("ascii").startsWith("%PDF-")) {
          throw new Error(`${relative(ROOT, p)}: invalid alloy PDF fixture`);
        }
        alloyCount++;
      } else {
        auditPdfBuffer(buf, relative(ROOT, p));
        if (qpdf) auditPdfWithQpdf(p, qpdf);
        pdfCount++;
      }
    }
  }
  const qpdfNote = qpdf
    ? `, qpdf --check passed for ${pdfCount} PDFs`
    : ", qpdf --check skipped (qpdf not on PATH)";
  console.log(
    `OK  audited ${pairedCount} paired OOXML/ODF packages, ${pdfCount} PDF fixtures, and ${alloyCount} Alloy archives${qpdfNote}`
  );
}

main();
