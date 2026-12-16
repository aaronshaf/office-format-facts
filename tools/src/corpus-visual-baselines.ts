import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cmpAscii } from "./lib/schema.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const BASELINES_PATH = join(ROOT, "corpus", "visual-baselines.json");
const WORK_TMP = join(tmpdir(), "corpus-visual-baselines");

const POSITIVE_PDFS = readdirSync(join(ROOT, "corpus", "pdf"))
  .filter((n) => n.startsWith("d") && n.endsWith(".pdf"))
  .sort(cmpAscii);

const WAVE6B_OFFICE = [
  "corpus/docx/modern-comments-rprchange.docx",
  "corpus/odt/modern-comments-rprchange.odt",
  "corpus/docx/toc-index-body-and-bib.docx",
  "corpus/odt/toc-index-body-and-bib.odt",
  "corpus/xlsx/dynamic-array-and-xlfn.xlsx",
  "corpus/ods/dynamic-array-and-xlfn.ods",
  "corpus/xlsx/openformula-eval-and-3d.xlsx",
  "corpus/ods/openformula-eval-and-3d.ods",
  "corpus/pptx/preset-guides-and-effects.pptx",
  "corpus/odp/preset-guides-and-effects.odp",
  "corpus/pptx/custom-shape-equations-3d.pptx",
  "corpus/odp/custom-shape-equations-3d.odp",
] as const;

const DHASH_THRESHOLD = 6;
const RENDER_DPI = 72;

type PageBaseline = {
  width: number;
  height: number;
  dhash: string;
  pgm_sha256: string;
};

type FixtureBaseline = {
  pages: PageBaseline[];
};

type BaselineFile = {
  version: 1;
  dpi: number;
  fixtures: Record<string, FixtureBaseline>;
};

function which(cmd: string): string | null {
  const proc = spawnSync("which", [cmd], { timeout: 5000 });
  if (proc.status === 0) {
    const out = proc.stdout.toString("utf8").trim().split("\n")[0];
    return out || null;
  }
  return null;
}

function parseArgs(): { mode: "update" | "check"; scope: "pdf" | "full" } {
  const args = process.argv.slice(2);
  let mode: "update" | "check" = "check";
  let scope: "pdf" | "full" = "full";
  for (const a of args) {
    if (a === "--update") mode = "update";
    else if (a === "--check") mode = "check";
    else if (a === "--scope") continue;
    else if (args[args.indexOf(a) - 1] === "--scope" && (a === "pdf" || a === "full")) scope = a;
  }
  const scopeIdx = args.indexOf("--scope");
  if (scopeIdx >= 0 && args[scopeIdx + 1] === "pdf") scope = "pdf";
  if (scopeIdx >= 0 && args[scopeIdx + 1] === "full") scope = "full";
  return { mode, scope };
}

function fixtureList(scope: "pdf" | "full"): string[] {
  const pdfs = POSITIVE_PDFS.map((n) => join("corpus", "pdf", n));
  if (scope === "pdf") return pdfs;
  return [...pdfs, ...WAVE6B_OFFICE];
}

function readPgmGray(path: string): { width: number; height: number; pixels: Uint8Array } {
  const raw = readFileSync(path);
  let pos = 0;
  const nextLine = (): string => {
    const start = pos;
    while (pos < raw.length && raw[pos] !== 0x0a) pos += 1;
    const line = raw.toString("ascii", start, pos);
    if (pos < raw.length) pos += 1;
    return line;
  };
  const magic = nextLine();
  if (magic !== "P5") throw new Error(`expected P5 PGM, got ${magic} (${path})`);
  let dims = "";
  while (true) {
    dims = nextLine().trim();
    if (dims.length > 0 && !dims.startsWith("#")) break;
  }
  const [w, h] = dims.split(/\s+/).map((x) => Number.parseInt(x, 10));
  let maxvalLine = "";
  while (true) {
    maxvalLine = nextLine().trim();
    if (maxvalLine.length > 0 && !maxvalLine.startsWith("#")) break;
  }
  const maxval = Number.parseInt(maxvalLine, 10);
  if (maxval > 255) throw new Error(`unsupported PGM maxval ${maxval}`);
  const pixels = new Uint8Array(raw.subarray(pos, pos + w * h));
  return { width: w, height: h, pixels };
}

function computeDhash8(pixels: Uint8Array, width: number, height: number): string {
  const targetW = 9;
  const targetH = 8;
  const sample = new Uint8Array(targetW * targetH);
  for (let y = 0; y < targetH; y += 1) {
    const sy = Math.min(height - 1, Math.floor((y * height) / targetH));
    for (let x = 0; x < targetW; x += 1) {
      const sx = Math.min(width - 1, Math.floor((x * width) / targetW));
      sample[y * targetW + x] = pixels[sy * width + sx];
    }
  }
  let bits = 0n;
  let bitIdx = 0;
  for (let y = 0; y < targetH; y += 1) {
    for (let x = 0; x < targetW - 1; x += 1) {
      const left = sample[y * targetW + x];
      const right = sample[y * targetW + x + 1];
      if (left > right) bits |= 1n << BigInt(63 - bitIdx);
      bitIdx += 1;
    }
  }
  return bits.toString(16).padStart(16, "0");
}

function hammingHex(a: string, b: string): number {
  const ax = BigInt(`0x${a}`);
  const bx = BigInt(`0x${b}`);
  let x = ax ^ bx;
  let n = 0;
  while (x > 0n) {
    n += Number(x & 1n);
    x >>= 1n;
  }
  return n;
}

function convertToPdf(soffice: string, inputPath: string, outDir: string): string {
  const proc = spawnSync(soffice, ["--headless", "--convert-to", "pdf", "--outdir", outDir, inputPath], {
    stdio: "ignore",
    timeout: 120_000,
  });
  if (proc.status !== 0) throw new Error(`soffice convert failed for ${inputPath}`);
  const stem = basename(inputPath, extname(inputPath));
  const outPath = join(outDir, `${stem}.pdf`);
  if (!existsSync(outPath) || statSync(outPath).size === 0) {
    throw new Error(`missing PDF output for ${inputPath}`);
  }
  return outPath;
}

function renderPages(pdfPath: string, ppmDir: string, prefix: string): PageBaseline[] {
  const proc = spawnSync(
    "pdftoppm",
    ["-gray", "-r", String(RENDER_DPI), pdfPath, join(ppmDir, prefix)],
    { stdio: "ignore", timeout: 120_000 }
  );
  if (proc.status !== 0) throw new Error(`pdftoppm failed for ${pdfPath}`);
  const ppmFiles = readdirSync(ppmDir)
    .filter((f) => f.startsWith(`${basename(prefix)}`) && f.endsWith(".pgm"))
    .sort(cmpAscii);
  if (ppmFiles.length === 0) throw new Error(`no PGM pages for ${pdfPath}`);
  return ppmFiles.map((f) => {
    const full = join(ppmDir, f);
    const raw = readFileSync(full);
    const { width, height, pixels } = readPgmGray(full);
    return {
      width,
      height,
      dhash: computeDhash8(pixels, width, height),
      pgm_sha256: createHash("sha256").update(raw).digest("hex"),
    };
  });
}

function measureFixtures(paths: string[], soffice: string | null): BaselineFile {
  rmSync(WORK_TMP, { recursive: true, force: true });
  ensureWorkTmp();
  try {
    const fixtures: Record<string, FixtureBaseline> = {};
    for (const rel of paths) {
      const abs = join(ROOT, rel);
      if (!existsSync(abs)) throw new Error(`missing fixture ${rel}`);
      const convertDir = mkdtempSync(join(WORK_TMP, "cvt-"));
      const ppmDir = mkdtempSync(join(WORK_TMP, "ppm-"));
      try {
        const ext = extname(abs).toLowerCase();
        const pdfPath = ext === ".pdf" ? abs : convertToPdf(soffice!, abs, convertDir);
        const pages = renderPages(pdfPath, ppmDir, "page");
        fixtures[rel] = { pages };
      } finally {
        rmSync(convertDir, { recursive: true, force: true });
        rmSync(ppmDir, { recursive: true, force: true });
      }
    }
    return { version: 1, dpi: RENDER_DPI, fixtures };
  } finally {
    rmSync(WORK_TMP, { recursive: true, force: true });
  }
}

function ensureWorkTmp(): void {
  mkdirSync(WORK_TMP, { recursive: true });
}

function main(): number {
  const { mode, scope } = parseArgs();
  const soffice = which("soffice");
  const pdftoppm = which("pdftoppm");
  if (!pdftoppm) {
    console.log("SKIP visual baselines (pdftoppm not found)");
    return 0;
  }
  const paths = fixtureList(scope);
  const needsSoffice = paths.some((p) => !p.endsWith(".pdf"));
  if (needsSoffice && !soffice) {
    console.log("SKIP visual baselines (soffice not found)");
    return 0;
  }

  const measured = measureFixtures(paths, soffice);
  if (mode === "update") {
    writeFileSync(BASELINES_PATH, `${JSON.stringify(measured, null, 2)}\n`);
    console.log(`Wrote ${BASELINES_PATH} (${paths.length} fixtures)`);
    return 0;
  }

  if (!existsSync(BASELINES_PATH)) {
    console.error(`FAIL missing ${BASELINES_PATH}; run with --update`);
    return 1;
  }
  const expected = JSON.parse(readFileSync(BASELINES_PATH, "utf8")) as BaselineFile;
  let failures = 0;
  for (const rel of paths) {
    const got = measured.fixtures[rel];
    const exp = expected.fixtures[rel];
    if (!exp) {
      console.error(`FAIL ${rel}: no baseline entry`);
      failures += 1;
      continue;
    }
    if (!got) {
      console.error(`FAIL ${rel}: could not render`);
      failures += 1;
      continue;
    }
    let fixtureOk = true;
    if (got.pages.length !== exp.pages.length) {
      console.error(`FAIL ${rel}: page count ${got.pages.length} vs ${exp.pages.length}`);
      failures += 1;
      fixtureOk = false;
    } else {
      for (let i = 0; i < got.pages.length; i += 1) {
        const g = got.pages[i];
        const e = exp.pages[i];
        if (g.width !== e.width || g.height !== e.height) {
          console.error(`FAIL ${rel} page ${i + 1}: size ${g.width}x${g.height} vs ${e.width}x${e.height}`);
          failures += 1;
          fixtureOk = false;
          continue;
        }
        const dist = hammingHex(g.dhash, e.dhash);
        if (dist > DHASH_THRESHOLD) {
          console.error(`FAIL ${rel} page ${i + 1}: dhash distance ${dist} > ${DHASH_THRESHOLD}`);
          failures += 1;
          fixtureOk = false;
        }
      }
    }
    if (fixtureOk) console.log(`OK   ${rel}`);
  }
  if (failures > 0) {
    console.error(`${failures} visual baseline failure(s)`);
    return 1;
  }
  console.log(`Visual baselines OK (${paths.length} fixtures, scope=${scope})`);
  return 0;
}

process.exit(main());