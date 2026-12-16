import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { formatCoverageMatrixMarkdown } from "./lib/traceability.js";
import { cmpAscii, listFiles, parseFrontmatter } from "./lib/schema.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");

interface FactItem {
  id: string;
  subject?: string | string[];
  confidence?: string;
  needs?: string;
}

interface FactFile {
  fact_set?: string;
  facts?: FactItem[];
}

function inventoryDigest(): string {
  const hash = createHash("sha256");
  for (const p of listFiles(join(ROOT, "facts"), ".json")) {
    if (p.endsWith("facts.schema.json")) continue;
    hash.update(readFileSync(p));
  }
  return hash.digest("hex").slice(0, 12);
}

function parsePageLinks(): Map<string, string[]> {
  const map = new Map<string, Set<string>>();
  for (const p of listFiles(join(ROOT, "pages"), ".md")) {
    if (basename(p) === "_generated_inventory.md") continue;
    const fm = parseFrontmatter(p, ROOT);
    const facts = (fm.facts as string[]) ?? [];
    const tests = (fm.tests as string[]) ?? [];
    for (const fid of facts) {
      let set = map.get(fid);
      if (!set) {
        set = new Set<string>();
        map.set(fid, set);
      }
      for (const t of tests) set.add(t);
    }
  }
  const out = new Map<string, string[]>();
  for (const [k, v] of map.entries()) {
    out.set(k, Array.from(v).sort(cmpAscii));
  }
  return out;
}

function formatSubject(subject: string | string[] | undefined): string {
  if (Array.isArray(subject)) return subject.join(", ");
  return String(subject ?? "");
}

function writeInventory(): void {
  const factRows: Array<[string, number, number, number, number, number]> = [];
  let totalFacts = 0;
  let totalPending = 0;

  for (const p of listFiles(join(ROOT, "facts"), ".json")) {
    if (p.endsWith("facts.schema.json")) continue;
    const data = JSON.parse(readFileSync(p, "utf8")) as FactFile;
    const facts = data.facts ?? [];
    const specN = facts.filter((f) => f.confidence === "spec-stated").length;
    const obsN = facts.filter(
      (f) => f.confidence === "observed-in-LibreOffice" || f.confidence === "observed-in-Word"
    ).length;
    const infN = facts.filter((f) => f.confidence === "inferred").length;
    const pendN = facts.filter((f) => Boolean(f.needs)).length;
    factRows.push([data.fact_set ?? "?", facts.length, specN, obsN, infN, pendN]);
    totalFacts += facts.length;
    totalPending += pendN;
  }

  const mappingsN = listFiles(join(ROOT, "mappings"), ".json").filter((p) => !p.endsWith("mappings.schema.json")).length;
  const pagesN = listFiles(join(ROOT, "pages"), ".md").filter((p) => basename(p) !== "_generated_inventory.md").length;
  const suitePaths = listFiles(join(ROOT, "conformance"), ".json");
  let casesN = 0;
  for (const sp of suitePaths) {
    const s = JSON.parse(readFileSync(sp, "utf8")) as { cases?: unknown[] };
    casesN += (s.cases ?? []).length;
  }
  const alloyN = listFiles(join(ROOT, "formal", "alloy"), ".als").length;
  const corpusDirs: Array<[string, string]> = [
    ["docx", ".docx"],
    ["odt", ".odt"],
    ["xlsx", ".xlsx"],
    ["ods", ".ods"],
    ["pptx", ".pptx"],
    ["odp", ".odp"],
    ["pdf", ".pdf"],
  ];
  const allCorpus: string[] = [];
  for (const [sub, ext] of corpusDirs) {
    for (const p of listFiles(join(ROOT, "corpus", sub), ext)) {
      allCorpus.push(basename(p));
    }
  }
  const alloyCorpusN = allCorpus.filter((n) => n.startsWith("alloy-")).length;
  const pairedCorpusN = allCorpus.length - alloyCorpusN;

  const lines = [
    "# Generated inventory (do not edit)",
    "",
    `facts-digest: ${inventoryDigest()}`,
    "",
    "## Repository totals",
    "",
    "| Metric | Count |",
    "|---|---:|",
    `| Fact sets | ${factRows.length} |`,
    `| Unique facts | ${totalFacts} |`,
    `| Mappings | ${mappingsN} |`,
    `| Pages | ${pagesN} |`,
    `| Conformance suites | ${suitePaths.length} |`,
    `| Conformance cases | ${casesN} |`,
    `| Alloy models | ${alloyN} |`,
    `| Corpus fixtures (paired) | ${pairedCorpusN} |`,
    `| Corpus fixtures (Alloy) | ${alloyCorpusN} |`,
    `| Word-pending facts | ${totalPending} |`,
    "",
    "## Fact sets",
    "",
    "| fact_set | facts | spec-stated | observed | inferred | word-pending |",
    "|---|---:|---:|---:|---:|---:|",
  ];
  for (const [fset, cnt, specN, obsN, infN, pendN] of factRows) {
    lines.push(`| ${fset} | ${cnt} | ${specN} | ${obsN} | ${infN} | ${pendN} |`);
  }
  lines.push("", ...formatCoverageMatrixMarkdown(ROOT));
  const out = join(ROOT, "pages", "_generated_inventory.md");
  writeFileSync(out, lines.join("\n") + "\n");
  console.log(`wrote ${out}`);
}

// Wave 6C triage log: pending items resolved by MS-OI29500 / ECMA-376 text
// (their `needs` was removed from facts/*.json). Keep in sync with the facts.
const WAVE6C_RESOLVED: Array<[string, string, string]> = [
  ["wml.toggle.xor", "MS-OI29500 §2.1.230(a)", "Word toggle-property resolution across style levels; document default true flips on even count of false levels."],
  ["wml.field.locked", "MS-OI29500 fldLock attribute text", "Locked field contents remain the cached result regardless of recalculation."],
  ["wml.drawing.srcRect", "MS-OI29500 §2.1.1307(a)", "Negative srcRect percentage is an outset in Office only when the blip is not tiled."],
  ["sml.xf.styleInheritance", "MS-OI29500 §2.1.721(e)", "Omitted apply* flag on cellXfs defaults to false, so the xf follows its cellStyleXfs parent."],
];

function writeWordPending(): void {
  const factTests = parsePageLinks();
  const rows: Array<[string, string, string, string, string]> = [];
  for (const p of listFiles(join(ROOT, "facts"), ".json")) {
    if (p.endsWith("facts.schema.json")) continue;
    const data = JSON.parse(readFileSync(p, "utf8")) as FactFile;
    const fset = data.fact_set ?? "?";
    for (const fact of data.facts ?? []) {
      if (!fact.needs) continue;
      const fid = fact.id;
      const subj = formatSubject(fact.subject);
      const tests = (factTests.get(fid) ?? []).map((t) => `\`${t}\``).join(", ") || "—";
      rows.push([fid, fset, subj, fact.needs, tests]);
    }
  }
  const isWord = (fset: string) => fset.startsWith("wml") || fset === "mce-compat";
  const wordRows = rows.filter((r) => isWord(r[1]));
  const otherRows = rows.filter((r) => !isWord(r[1]));
  const tableRow = (r: [string, string, string, string, string]) =>
    `| \`${r[0]}\` | \`${r[1]}\` | \`${r[2]}\` | ${r[3]} | ${r[4]} |  |  |`;
  const header = [
    "| Fact ID | Fact Set | Subject | Needs | Linked Corpus Tests | Word build | Observed result |",
    "|---|---|---|---|---|---|---|",
  ];

  const lines = [
    "# Pending Microsoft Word observations (do not edit)",
    "",
    "Generated from `facts/*.json` entries with `needs` and linked page `tests:`.",
    "Regenerate with `node tools/dist/facts-to-pages.js`; the triage log below is maintained in `tools/src/facts-to-pages.ts`.",
    "",
    `## Resolved in Wave 6C triage (${WAVE6C_RESOLVED.length} items)`,
    "",
    "Resolved by Open Specifications text in `spec-cache/gate-text`; `needs` removed from the fact.",
    "",
    "| Fact ID | Evidence | Rule recorded |",
    "|---|---|---|",
    ...WAVE6C_RESOLVED.map(([id, ev, rule]) => `| \`${id}\` | ${ev} | ${rule} |`),
    "",
    `## Remaining Microsoft Word-Only Proprietary Ambiguities (${wordRows.length} items)`,
    "",
    "Behavior that only Word desktop/web builds can confirm; neither MS-OI29500, MS-OE376, MS-DOCX, ECMA-376 nor LibreOffice settles it.",
    "",
    ...header,
    ...wordRows.map(tableRow),
    "",
    `## Remaining ambiguities in other applications and viewers (${otherRows.length} items)`,
    "",
    "Excel, PowerPoint, ODF/LibreOffice and PDF viewer questions. Not Word-specific; listed here so they are not mistaken for Word-only items.",
    "",
    ...header,
    ...otherRows.map(tableRow),
  ];
  const outDir = join(ROOT, "observations");
  mkdirSync(outDir, { recursive: true });
  const out = join(outDir, "word-pending.md");
  writeFileSync(out, lines.join("\n") + "\n");
  console.log(`wrote ${out}`);
}

writeInventory();
writeWordPending();
