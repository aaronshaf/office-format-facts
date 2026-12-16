import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cmpAscii, listFiles, parseFrontmatter } from "./schema.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const TOOLS_ROOT = resolve(HERE, "../..");
const REPO_ROOT = resolve(TOOLS_ROOT, "..");

export interface TraceabilityJson {
  version: number;
  conformance_overrides?: Record<string, { fact_sets: string[] }>;
  alloy?: Record<string, { fact_sets: string[] }>;
}

export interface ConformanceSuiteTrace {
  file: string;
  suite: string;
  caseCount: number;
  factSets: string[];
  leanModule: string;
}

export interface AlloyModelTrace {
  file: string;
  factSets: string[];
}

export interface FactSetCoverageRow {
  factSet: string;
  factCount: number;
  leanSuites: Array<{ suite: string; vectors: number }>;
  alloyModels: string[];
  corpusPaired: number;
  corpusAlloy: number;
}

export interface CoverageSummary {
  factSetCount: number;
  uniqueFacts: number;
  withLean: number;
  withAlloy: number;
  withCorpusPaired: number;
  withCorpusAlloy: number;
  withAnyCorpus: number;
}

const CASE_TO_LEAN_SPECIAL: Record<string, string> = {
  opcCases: "OPC.lean",
  styleCases: "StyleResolution.lean",
  spreadsheetCellsCases: "Spreadsheets.lean",
  presentationSlidesCases: "Presentations.lean",
  tablesAdvancedCases: "AdvancedTables.lean",
  spreadsheetPivotTablesCases: "PivotTables.lean",
  pdfCryptoAndFiltersCases: "PdfCryptoAndFilters.lean",
  pdfShadingCompositionCases: "PdfShadingAndComposition.lean",
  pdfColorProducersCases: "PdfColorAndProducers.lean",
  odfPdfDeepCases: "DmlGuidesEffects.lean",
};

function leanModuleForCase(caseName: string): string {
  const special = CASE_TO_LEAN_SPECIAL[caseName];
  if (special) return special;
  const stem = caseName.replace(/Cases$/, "");
  return stem.charAt(0).toUpperCase() + stem.slice(1) + ".lean";
}

function factSetFromFactsFileStem(root: string, stem: string): string {
  const path = join(root, "facts", stem + ".json");
  if (!existsSync(path)) return stem;
  const data = JSON.parse(readFileSync(path, "utf8")) as { fact_set?: string };
  return data.fact_set ?? stem;
}

function parseLeanFactSets(root: string, leanPath: string): string[] {
  if (!existsSync(leanPath)) return [];
  const text = readFileSync(leanPath, "utf8");
  const stems = new Set<string>();
  const re = /facts\/([a-z0-9-]+)\.json/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    stems.add(m[1]);
  }
  const sets = new Set<string>();
  for (const stem of stems) {
    sets.add(factSetFromFactsFileStem(root, stem));
  }
  return Array.from(sets).sort(cmpAscii);
}

function loadTraceabilityJson(): TraceabilityJson {
  const path = join(TOOLS_ROOT, "traceability.json");
  const data = JSON.parse(readFileSync(path, "utf8")) as TraceabilityJson;
  if (data.version !== 1) {
    throw new Error(`tools/traceability.json: unsupported version ${String(data.version)}`);
  }
  return data;
}

export function loadKnownFactSets(root = REPO_ROOT): Map<string, number> {
  const map = new Map<string, number>();
  for (const p of listFiles(join(root, "facts"), ".json")) {
    if (p.endsWith("facts.schema.json")) continue;
    const data = JSON.parse(readFileSync(p, "utf8")) as { fact_set?: string; facts?: unknown[] };
    if (!data.fact_set) continue;
    map.set(data.fact_set, (data.facts ?? []).length);
  }
  return map;
}

export function buildConformanceTraces(root = REPO_ROOT): ConformanceSuiteTrace[] {
  const expPath = join(root, "formal", "lean", "ExportConformance.lean");
  const exp = readFileSync(expPath, "utf8");
  const leanDir = join(root, "formal", "lean", "OfficeFormatFacts");
  const traceability = loadTraceabilityJson();
  const overrides = traceability.conformance_overrides ?? {};

  const pairs = Array.from(exp.matchAll(/writeFile \(root \/ \"([^\"]+\.json)\"[^;]+?(\w+Cases)/g));
  const out: ConformanceSuiteTrace[] = [];

  for (const m of pairs) {
    const file = m[1];
    const caseName = m[2];
    const confPath = join(root, "conformance", file);
    const conf = JSON.parse(readFileSync(confPath, "utf8")) as { suite?: string; cases?: unknown[] };
    const leanModule = leanModuleForCase(caseName);
    let factSets = parseLeanFactSets(root, join(leanDir, leanModule));
    const suiteStem = file.replace(/\.json$/, "");
    const exactFact = join(root, "facts", suiteStem + ".json");
    if (existsSync(exactFact)) {
      const fromSuiteStem = factSetFromFactsFileStem(root, suiteStem);
      if (!factSets.includes(fromSuiteStem)) {
        factSets = [...factSets, fromSuiteStem].sort(cmpAscii);
      }
    }
    const override = overrides[file];
    if (override?.fact_sets?.length) {
      factSets = [...override.fact_sets].sort(cmpAscii);
    }
    out.push({
      file,
      suite: conf.suite ?? suiteStem,
      caseCount: conf.cases?.length ?? 0,
      factSets,
      leanModule,
    });
  }
  out.sort((a, b) => cmpAscii(a.file, b.file));
  return out;
}

function parseAlloyFactStems(alsPath: string): string[] {
  const text = readFileSync(alsPath, "utf8");
  const stems = new Set<string>();
  const re = /facts\/([a-z0-9-]+)\.json/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    stems.add(m[1]);
  }
  return Array.from(stems).sort(cmpAscii);
}

export function buildAlloyTraces(root = REPO_ROOT): AlloyModelTrace[] {
  const traceability = loadTraceabilityJson();
  const alloyMap = traceability.alloy ?? {};
  const alsPaths = listFiles(join(root, "formal", "alloy"), ".als");
  const out: AlloyModelTrace[] = [];

  for (const abs of alsPaths) {
    const file = basename(abs);
    let factSets: string[];
    const mapped = alloyMap[file];
    if (mapped?.fact_sets?.length) {
      factSets = [...mapped.fact_sets].sort(cmpAscii);
    } else {
      factSets = parseAlloyFactStems(abs);
    }
    out.push({ file, factSets });
  }
  out.sort((a, b) => cmpAscii(a.file, b.file));
  return out;
}

function corpusFixtureCounts(root = REPO_ROOT): Map<string, { paired: number; alloy: number }> {
  const byFactSet = new Map<string, { paired: Set<string>; alloy: Set<string> }>();
  const factIdToSet = new Map<string, string>();

  for (const p of listFiles(join(root, "facts"), ".json")) {
    if (p.endsWith("facts.schema.json")) continue;
    const data = JSON.parse(readFileSync(p, "utf8")) as { fact_set?: string; facts?: Array<{ id?: string }> };
    const fset = data.fact_set;
    if (!fset) continue;
    for (const f of data.facts ?? []) {
      if (f.id) factIdToSet.set(f.id, fset);
    }
  }

  for (const p of listFiles(join(root, "pages"), ".md")) {
    if (basename(p) === "_generated_inventory.md") continue;
    const fm = parseFrontmatter(p, root);
    const factsList = (fm.facts as string[]) ?? [];
    const tests = (fm.tests as string[]) ?? [];
    const sets = new Set<string>();
    for (const fid of factsList) {
      const owner = factIdToSet.get(fid);
      if (owner) sets.add(owner);
    }
    for (const set of sets) {
      let entry = byFactSet.get(set);
      if (!entry) {
        entry = { paired: new Set(), alloy: new Set() };
        byFactSet.set(set, entry);
      }
      for (const t of tests) {
        const name = basename(t);
        if (name.startsWith("alloy-")) entry.alloy.add(t);
        else entry.paired.add(t);
      }
    }
  }

  const counts = new Map<string, { paired: number; alloy: number }>();
  for (const [set, v] of byFactSet.entries()) {
    counts.set(set, { paired: v.paired.size, alloy: v.alloy.size });
  }
  return counts;
}

export function buildFactSetCoverageMatrix(root = REPO_ROOT): {
  rows: FactSetCoverageRow[];
  summary: CoverageSummary;
} {
  const factSets = loadKnownFactSets(root);
  const conformance = buildConformanceTraces(root);
  const alloy = buildAlloyTraces(root);
  const corpus = corpusFixtureCounts(root);

  const leanBySet = new Map<string, Array<{ suite: string; vectors: number }>>();
  for (const s of conformance) {
    for (const fs of s.factSets) {
      let list = leanBySet.get(fs);
      if (!list) {
        list = [];
        leanBySet.set(fs, list);
      }
      list.push({ suite: s.suite, vectors: s.caseCount });
    }
  }

  const alloyBySet = new Map<string, string[]>();
  for (const m of alloy) {
    const stem = m.file.replace(/\.als$/, "");
    for (const fs of m.factSets) {
      const list = alloyBySet.get(fs) ?? [];
      list.push(stem);
      alloyBySet.set(fs, list);
    }
  }

  let uniqueFacts = 0;
  const rows: FactSetCoverageRow[] = [];
  for (const [factSet, factCount] of Array.from(factSets.entries()).sort((a, b) => cmpAscii(a[0], b[0]))) {
    uniqueFacts += factCount;
    const leanSuites = (leanBySet.get(factSet) ?? []).sort((a, b) => cmpAscii(a.suite, b.suite));
    const alloyModels = (alloyBySet.get(factSet) ?? []).sort(cmpAscii);
    const c = corpus.get(factSet) ?? { paired: 0, alloy: 0 };
    rows.push({
      factSet,
      factCount,
      leanSuites,
      alloyModels,
      corpusPaired: c.paired,
      corpusAlloy: c.alloy,
    });
  }

  let withLean = 0;
  let withAlloy = 0;
  let withCorpusPaired = 0;
  let withCorpusAlloy = 0;
  let withAnyCorpus = 0;
  for (const r of rows) {
    if (r.leanSuites.length > 0) withLean++;
    if (r.alloyModels.length > 0) withAlloy++;
    if (r.corpusPaired > 0) withCorpusPaired++;
    if (r.corpusAlloy > 0) withCorpusAlloy++;
    if (r.corpusPaired > 0 || r.corpusAlloy > 0) withAnyCorpus++;
  }

  return {
    rows,
    summary: {
      factSetCount: factSets.size,
      uniqueFacts,
      withLean,
      withAlloy,
      withCorpusPaired,
      withCorpusAlloy,
      withAnyCorpus,
    },
  };
}

export function validateTraceabilityMappings(root = REPO_ROOT): void {
  const known = new Set(loadKnownFactSets(root).keys());
  const errors: string[] = [];

  const conformance = buildConformanceTraces(root);
  const onDiskConf = listFiles(join(root, "conformance"), ".json").map((p) => basename(p)).sort(cmpAscii);
  const mappedConf = conformance.map((c) => c.file).sort(cmpAscii);
  if (JSON.stringify(onDiskConf) !== JSON.stringify(mappedConf)) {
    errors.push(
      `conformance suite file list mismatch: disk=${JSON.stringify(onDiskConf)} mapped=${JSON.stringify(mappedConf)}`
    );
  }
  for (const s of conformance) {
    if (s.factSets.length === 0) {
      errors.push(`conformance suite '${s.file}' has no fact_sets mapping`);
    }
    for (const fs of s.factSets) {
      if (!known.has(fs)) {
        errors.push(`conformance suite '${s.file}' references unknown fact_set '${fs}'`);
      }
    }
  }

  const alloy = buildAlloyTraces(root);
  const onDiskAls = listFiles(join(root, "formal", "alloy"), ".als").map((p) => basename(p)).sort(cmpAscii);
  const mappedAls = alloy.map((a) => a.file).sort(cmpAscii);
  if (JSON.stringify(onDiskAls) !== JSON.stringify(mappedAls)) {
    errors.push(`Alloy model file list mismatch: disk=${JSON.stringify(onDiskAls)} mapped=${JSON.stringify(mappedAls)}`);
  }
  for (const m of alloy) {
    if (m.factSets.length === 0) {
      errors.push(`Alloy model '${m.file}' has no fact_sets mapping`);
    }
    for (const fs of m.factSets) {
      if (!known.has(fs)) {
        errors.push(`Alloy model '${m.file}' references unknown fact_set '${fs}'`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(errors.join("; "));
  }
}

function formatLeanCell(suites: Array<{ suite: string; vectors: number }>): string {
  if (suites.length === 0) return "—";
  return suites.map((s) => `${s.suite} (${s.vectors})`).join(", ");
}

function formatAlloyCell(models: string[]): string {
  if (models.length === 0) return "—";
  return models.join(", ");
}

function formatCorpusCell(paired: number, alloy: number): string {
  if (paired === 0 && alloy === 0) return "—";
  const parts: string[] = [];
  if (paired > 0) parts.push(`${paired} paired`);
  if (alloy > 0) parts.push(`${alloy} alloy`);
  return parts.join(", ");
}

export function formatCoverageMatrixMarkdown(root = REPO_ROOT): string[] {
  const { rows, summary } = buildFactSetCoverageMatrix(root);
  const lines = [
    "## Formal Verification & Corpus Coverage Matrix",
    "",
    "Lean conformance vector suites (`conformance/*.json`, emitted from `formal/lean`), Alloy structural models (`formal/alloy/*.als`), and corpus fixtures linked from page `tests:` frontmatter.",
    "",
    "### Coverage summary",
    "",
    "| Metric | Count |",
    "|---|---:|",
    `| Fact sets (total) | ${summary.factSetCount} |`,
    `| Unique facts | ${summary.uniqueFacts} |`,
    `| Fact sets with Lean conformance suite(s) | ${summary.withLean} |`,
    `| Fact sets with Alloy structural model(s) | ${summary.withAlloy} |`,
    `| Fact sets with paired corpus fixture(s) | ${summary.withCorpusPaired} |`,
    `| Fact sets with Alloy corpus fixture(s) | ${summary.withCorpusAlloy} |`,
    `| Fact sets with any corpus fixture | ${summary.withAnyCorpus} |`,
    "",
    "### Per fact set",
    "",
    "| Fact Set | Facts | Lean Suites (Vectors) | Alloy Models | Corpus Fixtures |",
    "|---|---:|---|---|---|",
  ];
  for (const r of rows) {
    lines.push(
      `| ${r.factSet} | ${r.factCount} | ${formatLeanCell(r.leanSuites)} | ${formatAlloyCell(r.alloyModels)} | ${formatCorpusCell(r.corpusPaired, r.corpusAlloy)} |`
    );
  }
  lines.push("");
  return lines;
}