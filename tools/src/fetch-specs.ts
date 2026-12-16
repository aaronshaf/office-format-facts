import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cmpAscii } from "./lib/schema.js";
import { readZip } from "./lib/zip.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const CACHE = join(ROOT, "spec-cache");
const GATE = join(CACHE, "gate-text");
const MANIFEST = join(CACHE, ".manifest.json");
export const COMMITTED_MANIFEST = join(ROOT, "tools", "spec-manifest.json");
const MIN_GATE_BYTES = 1000;

export interface SpecManifestEntry {
  url: string;
  sha256: string;
  bytes?: number;
}

export interface SpecManifest {
  files: Record<string, SpecManifestEntry>;
}

export const SOURCES: Array<[string, "html" | "pdf" | "ecma_zip", string]> = [
  ["odf13-part2-packages.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.3/os/part2-packages/OpenDocument-v1.3-os-part2-packages.html"],
  ["odf13-part3-schema.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.3/os/part3-schema/OpenDocument-v1.3-os-part3-schema.html"],
  ["odf13-part4-formula.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.3/os/part4-formula/OpenDocument-v1.3-os-part4-formula.html"],
  ["odf14-part2-packages.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.4/os/part2-packages/OpenDocument-v1.4-os-part2-packages.html"],
  ["odf14-part3-schema.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.4/os/part3-schema/OpenDocument-v1.4-os-part3-schema.html"],
  ["odf14-part4-formula.txt", "html", "https://docs.oasis-open.org/office/OpenDocument/v1.4/os/part4-formula/OpenDocument-v1.4-os-part4-formula.html"],
  ["ecma-376-part2-5th.txt", "ecma_zip", "https://ecma-international.org/wp-content/uploads/ECMA-376-2_5th_edition_december_2021.zip"],
  ["ecma-376-part1-5th.txt", "ecma_zip", "https://ecma-international.org/wp-content/uploads/ECMA-376-1_5th_edition_december_2016.zip"],
  ["ecma-376-part3-5th.txt", "ecma_zip", "https://ecma-international.org/wp-content/uploads/ECMA-376-3_5th_edition_december_2015.zip"],
  ["ecma-388-openxps-1st.txt", "pdf", "https://ecma-international.org/wp-content/uploads/ECMA-388_1st_edition_june_2009.pdf"],
  ["ms-oi29500.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-OI29500/%5bMS-OI29500%5d.pdf"],
  ["ms-docx.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-DOCX/%5bMS-DOCX%5d.pdf"],
  ["ms-oe376.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-OE376/%5bMS-OE376%5d.pdf"],
  ["ms-xlsx.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-XLSX/%5bMS-XLSX%5d.pdf"],
  ["ms-pptx.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-PPTX/%5bMS-PPTX%5d.pdf"],
  ["ms-odrawxml.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-ODRAWXML/%5bMS-ODRAWXML%5d.pdf"],
  ["ms-offcrypto.txt", "pdf", "https://officeprotocoldocs-f5hpbjgea6b8gneq.b02.azurefd.net/files/MS-OFFCRYPTO/%5bMS-OFFCRYPTO%5d.pdf"],
  ["libreoffice-release-7.0.txt", "html", "https://wiki.documentfoundation.org/ReleaseNotes/7.0"],
];

function htmlToText(raw: Buffer): string {
  let html = raw.toString("utf8");
  html = html.replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, " ");
  html = html.replace(/<!--[\s\S]*?-->/g, " ");
  html = html.replace(/<[^>]+>/g, " ");
  return html
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function runPdftotext(pdfPath: string): string {
  const txtPath = `${pdfPath}.txt`;
  const proc = spawnSync("pdftotext", [pdfPath, txtPath], { timeout: 120_000 });
  if (proc.error || proc.status !== 0) {
    throw new Error(`pdftotext failed: ${proc.error?.message ?? proc.stderr.toString("utf8")}`);
  }
  return readFileSync(txtPath, "utf8");
}

async function fetchUrl(url: string): Promise<Buffer> {
  const resp = await fetch(url, {
    headers: { "User-Agent": "office-format-facts-fetch/0.2" },
    signal: AbortSignal.timeout(180_000),
  });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} ${resp.statusText} fetching ${url}`);
  }
  return Buffer.from(new Uint8Array(await resp.arrayBuffer()));
}

function extractPdfFromZip(data: Buffer): string {
  const entries = readZip(data);
  const pdfEntry = Array.from(entries.entries()).find(([k]) => k.toLowerCase().endsWith(".pdf"));
  if (!pdfEntry) throw new Error("No .pdf found inside ECMA zip");
  const tmp = mkdtempSync(join(tmpdir(), "off-fmt-pdf-"));
  try {
    const pdfPath = join(tmp, "doc.pdf");
    writeFileSync(pdfPath, pdfEntry[1]);
    return runPdftotext(pdfPath);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function gateReady(stem: string): boolean {
  const p = join(GATE, stem);
  return existsSync(p) && statSync(p).isFile() && statSync(p).size > MIN_GATE_BYTES;
}

export function sha256File(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function isCliMain(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return fileURLToPath(import.meta.url) === resolve(entry);
  } catch {
    return false;
  }
}

function gateTextFiles(): string[] {
  if (!existsSync(GATE) || !statSync(GATE).isDirectory()) return [];
  return readdirSync(GATE)
    .filter((name) => name.endsWith(".txt") && statSync(join(GATE, name)).isFile())
    .sort(cmpAscii);
}

export function verifyGateTextManifest(): number {
  if (!existsSync(COMMITTED_MANIFEST)) {
    console.error(`missing committed manifest: tools/spec-manifest.json`);
    return 1;
  }
  let manifest: SpecManifest;
  try {
    manifest = JSON.parse(readFileSync(COMMITTED_MANIFEST, "utf8")) as SpecManifest;
  } catch (err) {
    console.error(`invalid tools/spec-manifest.json: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }
  const recorded = manifest.files && typeof manifest.files === "object" ? manifest.files : {};
  if (!existsSync(GATE) || !statSync(GATE).isDirectory()) {
    console.error("spec-cache/gate-text missing; run: make fetch-specs");
    return 1;
  }

  const onDisk = gateTextFiles();
  const recordedNames = Object.keys(recorded).sort(cmpAscii);
  const diskSet = new Set(onDisk);
  const recSet = new Set(recordedNames);
  const errors: string[] = [];

  for (const name of onDisk) {
    if (!recSet.has(name)) {
      errors.push(`unrecorded file in spec-cache/gate-text/: ${name}`);
      continue;
    }
    const got = sha256File(join(GATE, name));
    const exp = recorded[name]?.sha256;
    if (got !== exp) {
      errors.push(`${name}: sha256 mismatch (got ${got}, expected ${exp})`);
    }
    const expBytes = recorded[name]?.bytes;
    if (typeof expBytes === "number") {
      const gotBytes = statSync(join(GATE, name)).size;
      if (gotBytes !== expBytes) {
        errors.push(`${name}: byte size mismatch (got ${gotBytes}, expected ${expBytes})`);
      }
    }
  }
  for (const name of recordedNames) {
    if (!diskSet.has(name)) {
      errors.push(`missing file in spec-cache/gate-text/: ${name}`);
    }
  }

  if (errors.length > 0) {
    for (const e of errors) console.error(e);
    return 1;
  }
  console.log(`OK  spec-cache/gate-text (${onDisk.length} file(s) match tools/spec-manifest.json)`);
  return 0;
}

function loadManifest(): Record<string, string> {
  try {
    const data = JSON.parse(readFileSync(MANIFEST, "utf8")) as { sources?: Record<string, string> };
    return data.sources && typeof data.sources === "object" ? { ...data.sources } : {};
  } catch {
    return {};
  }
}

function saveManifest(sources: Record<string, string>): void {
  mkdirSync(CACHE, { recursive: true });
  const sorted: Record<string, string> = {};
  for (const k of Object.keys(sources).sort(cmpAscii)) sorted[k] = sources[k];
  const tmp = `${MANIFEST}.tmp`;
  writeFileSync(tmp, JSON.stringify({ sources: sorted }, null, 1) + "\n");
  renameSync(tmp, MANIFEST);
}

function pruneStale(known: Set<string>): string[] {
  const removed: string[] = [];
  if (!existsSync(GATE)) return removed;
  for (const name of readdirSync(GATE).sort(cmpAscii)) {
    const p = join(GATE, name);
    if (name.endsWith(".txt") && !known.has(name) && statSync(p).isFile()) {
      unlinkSync(p);
      removed.push(name);
    }
  }
  return removed;
}

async function materialize(stem: string, kind: "html" | "pdf" | "ecma_zip", url: string): Promise<void> {
  mkdirSync(GATE, { recursive: true });
  const dest = join(GATE, stem);
  let text = "";
  const raw = await fetchUrl(url);
  if (kind === "html") {
    text = htmlToText(raw);
  } else if (kind === "pdf") {
    const tmp = mkdtempSync(join(tmpdir(), "off-fmt-pdf-"));
    try {
      const f = join(tmp, "spec.pdf");
      writeFileSync(f, raw);
      text = runPdftotext(f);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  } else {
    text = extractPdfFromZip(raw);
  }
  if (Buffer.from(text, "utf8").length <= MIN_GATE_BYTES) {
    throw new Error(`extracted text too small (${text.length} chars); refusing to cache`);
  }
  const tmpFile = `${dest}.tmp`;
  writeFileSync(tmpFile, text);
  renameSync(tmpFile, dest);
  const digest = createHash("sha256").update(text).digest("hex").slice(0, 16);
  console.log(`gate-text  ${stem}  ${text.length} chars  sha256:${digest}`);
}

export async function runFetchSpecs(refresh = false): Promise<number> {
  mkdirSync(CACHE, { recursive: true });
  const known = new Set(SOURCES.map(([s]) => s));
  for (const name of pruneStale(known)) {
    console.log(`prune      ${name}  (not in SOURCES)`);
  }
  const manifest = loadManifest();
  for (const k of Object.keys(manifest)) {
    if (!known.has(k)) delete manifest[k];
  }
  for (const [stem, kind, url] of SOURCES) {
    const urlChanged = manifest[stem] !== url;
    if (!refresh && !urlChanged && gateReady(stem)) {
      console.log(`cache-hit  ${stem}`);
      continue;
    }
    const reason = refresh ? "refresh" : urlChanged ? "url changed/unrecorded" : "missing/small";
    try {
      console.log(`fetch      ${stem}  <- ${url}  [${reason}]`);
      await materialize(stem, kind, url);
    } catch (err) {
      console.error(`FAIL ${stem}: ${err instanceof Error ? err.message : String(err)}`);
      delete manifest[stem];
      saveManifest(manifest);
      if (urlChanged) {
        try {
          unlinkSync(join(GATE, stem));
        } catch {
          // ignore
        }
      }
      return 1;
    }
    manifest[stem] = url;
    saveManifest(manifest);
  }
  saveManifest(manifest);
  return 0;
}

if (isCliMain()) {
  if (process.argv.includes("--verify-manifest")) {
    process.exit(verifyGateTextManifest());
  }
  const refresh = process.argv.includes("--refresh");
  runFetchSpecs(refresh).then((code) => process.exit(code));
}
