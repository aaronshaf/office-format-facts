import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { auditPdfBuffer } from "./lib/pdf.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const PDF_DIR = join(ROOT, "corpus", "pdf");

const FIXTURES = [
  "d01-syntax-xref.pdf",
  "d02-pages-boxes.pdf",
  "d03-graphics-ctm.pdf",
  "d04-fonts-encoding.pdf",
  "d05-text-operators.pdf",
  "d06-colors-transparency.pdf",
  "d07-streams-filters-images.pdf",
  "d08-annotations-navigation.pdf",
  "d09-forms-security.pdf",
  "d10-tagged-structure.pdf",
  "d11-lexical-linearization.pdf",
  "d12-paths-extgstate.pdf",
  "d13-type3-encodings.pdf",
  "d14-actions-transitions-measure.pdf",
  "d15-multimedia-portfolios-profiles.pdf",
  "d16-annotation-subtypes.pdf",
  "d17-forms-fdf-calc.pdf",
  "d18-images-filters-deep.pdf",
  "d19-typography-metrics.pdf",
  "d20-page-geometry-viewport.pdf",
  "d21-patterns-gradients-fills.pdf",
  "d22-pagination-imposition.pdf",
  "d23-color-management-spaces.pdf",
  "d24-semantic-structure-reflow.pdf",
] as const;

const TEXT_EXPECT: Record<(typeof FIXTURES)[number], string> = {
  "d01-syntax-xref.pdf": "PDF Syntax Xref",
  "d02-pages-boxes.pdf": "Page One",
  "d03-graphics-ctm.pdf": "Graphics CTM",
  "d04-fonts-encoding.pdf": "Fonts Encoding",
  "d05-text-operators.pdf": "Text Operators",
  "d06-colors-transparency.pdf": "Colors Alpha",
  "d07-streams-filters-images.pdf": "Streams Filters",
  "d08-annotations-navigation.pdf": "Annotations Links",
  "d09-forms-security.pdf": "Forms Field",
  "d10-tagged-structure.pdf": "Tagged Structure",
  "d11-lexical-linearization.pdf": "Lexical (Rules) Hex",
  "d12-paths-extgstate.pdf": "Paths ExtGState",
  "d13-type3-encodings.pdf": "Type3 Encodings",
  "d14-actions-transitions-measure.pdf": "Actions Transitions Measure",
  "d15-multimedia-portfolios-profiles.pdf": "Profiles Portfolio Metadata",
  "d16-annotation-subtypes.pdf": "Annotation Subtypes",
  "d17-forms-fdf-calc.pdf": "Forms FDF Calc",
  "d18-images-filters-deep.pdf": "Images Filters Deep",
  "d19-typography-metrics.pdf": "Typography Metrics",
  "d20-page-geometry-viewport.pdf": "Page Geometry Viewport",
  "d21-patterns-gradients-fills.pdf": "Patterns Gradients Fills",
  "d22-pagination-imposition.pdf": "Pagination Imposition Cover",
  "d23-color-management-spaces.pdf": "Color Management Spaces",
  "d24-semantic-structure-reflow.pdf": "Semantic Structure Reflow",
};

function which(cmd: string): string | null {
  const proc = spawnSync("which", [cmd], { timeout: 5000 });
  if (proc.status === 0) {
    const out = proc.stdout.toString("utf8").trim().split("\n")[0];
    return out || null;
  }
  return null;
}

function run(cmd: string, args: string[], timeout = 60_000): { status: number | null; stdout: string; stderr: string } {
  const proc = spawnSync(cmd, args, { timeout });
  return {
    status: proc.status,
    stdout: proc.stdout.toString("utf8"),
    stderr: proc.stderr.toString("utf8"),
  };
}

function parsePdfInfoPages(info: string): number {
  const m = info.match(/^Pages:\s+(\d+)/m);
  if (!m) throw new Error(`pdfinfo: could not parse Pages from:\n${info}`);
  return Number.parseInt(m[1], 10);
}

function parsePdfInfoPageRot(info: string): number | null {
  const m = info.match(/^Page\s+\d+\s+rot:\s+(\d+)/m);
  if (m) return Number.parseInt(m[1], 10);
  const m2 = info.match(/^Page rot:\s+(\d+)/m);
  if (m2) return Number.parseInt(m2[1], 10);
  return null;
}

function readPpmRgb(path: string): { width: number; height: number; data: Buffer } {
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
  if (magic !== "P6") throw new Error(`expected P6, got ${magic}`);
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
  void maxvalLine;
  return { width: w, height: h, data: Buffer.from(raw.toString("latin1", pos), "latin1") };
}

function main(): number {
  if (!which("pdfinfo") || !which("pdftotext") || !which("pdftoppm")) {
    console.log("SKIP pdf differential (poppler-utils not installed)");
    return 0;
  }

  let failures = 0;
  for (const name of FIXTURES) {
    const path = join(PDF_DIR, name);
    if (!existsSync(path)) {
      console.error(`FAIL ${name}: missing ${path}`);
      failures += 1;
      continue;
    }
    const buf = readFileSync(path);
    try {
      auditPdfBuffer(buf, name);
    } catch (err) {
      console.error(`FAIL ${name}: ${err instanceof Error ? err.message : String(err)}`);
      failures += 1;
      continue;
    }
    console.log(`OK   audit ${name}`);
  }

  const d02 = join(PDF_DIR, "d02-pages-boxes.pdf");
  const infoAll = run("pdfinfo", [d02]);
  if (infoAll.status !== 0) {
    console.error(`FAIL d02 pdfinfo: ${infoAll.stderr}`);
    failures += 1;
  } else {
    try {
      const pages = parsePdfInfoPages(infoAll.stdout);
      if (pages !== 2) throw new Error(`expected 2 pages, got ${pages}`);
      const infoP2 = run("pdfinfo", ["-f", "2", "-l", "2", d02]);
      const rot = parsePdfInfoPageRot(infoP2.stdout);
      if (rot !== 90) throw new Error(`expected page 2 rotation 90, got ${rot}`);
      console.log("OK   d02 page count and rotation");
    } catch (err) {
      console.error(`FAIL d02: ${err instanceof Error ? err.message : String(err)}`);
      failures += 1;
    }
  }

  for (const name of FIXTURES) {
    const path = join(PDF_DIR, name);
    const txtPath = `${path}.txt`;
    const proc = run("pdftotext", [path, txtPath]);
    if (proc.status !== 0) {
      console.error(`FAIL ${name} pdftotext: ${proc.stderr}`);
      failures += 1;
      continue;
    }
    const text = readFileSync(txtPath, "utf8");
    const needle = TEXT_EXPECT[name];
    if (!text.includes(needle)) {
      console.error(`FAIL ${name}: expected substring ${JSON.stringify(needle)} in extracted text`);
      failures += 1;
    } else {
      console.log(`OK   text ${name}`);
    }
    rmSync(txtPath, { force: true });
  }

  const d03 = join(PDF_DIR, "d03-graphics-ctm.pdf");
  const tmp = mkdtempSync(join(tmpdir(), "off-fmt-pdf-ppm-"));
  try {
    const prefix = join(tmp, "page");
    const ppmProc = run("pdftoppm", ["-r", "18", "-singlefile", d03, prefix], 120_000);
    if (ppmProc.status !== 0) {
      console.error(`FAIL d03 pdftoppm: ${ppmProc.stderr}`);
      failures += 1;
    } else {
      const ppmFiles = readdirSync(tmp).filter((f) => f.endsWith(".ppm")).sort();
      if (!ppmFiles.length) {
        console.error("FAIL d03: no PPM output");
        failures += 1;
      } else {
        const { width, height, data } = readPpmRgb(join(tmp, ppmFiles[0]));
        const cx = Math.floor(width / 2);
        const cy = Math.floor(height / 2);
        const idx = (cy * width + cx) * 3;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        if (r <= 200 || g >= 50 || b >= 50) {
          console.error(`FAIL d03 center pixel: expected red, got rgb(${r},${g},${b})`);
          failures += 1;
        } else {
          console.log("OK   d03 center pixel red");
        }
      }
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }

  if (failures > 0) {
    console.error(`${failures} PDF differential failure(s)`);
    return 1;
  }
  console.log("PDF differential verification passed");
  return 0;
}

process.exit(main());