#!/usr/bin/env node
// Spec-Section Coverage Report.
//
// Compares the clause numbers cited by facts/*.json (provenance[].ref) with the
// section headings discovered in the cached normative gate text under
// spec-cache/gate-text/ (populated by `make fetch-specs`). Coverage is measured
// on 2-level sections (e.g. "17.3" for §17.3.1.33).
//
// The helpers below are pure so tools/src/tools.test.ts can exercise them
// without spec-cache/ present.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");

/** Which cached gate-text files supply section headings for each provenance spec. */
export const SPEC_GATE_FILES: Record<string, string[]> = {
  "ECMA-376": ["ecma-376-part1-5th.txt", "ecma-376-part2-5th.txt", "ecma-376-part3-5th.txt"],
  "ECMA-388": ["ecma-388-openxps-1st.txt"],
  "MS-OI29500": ["ms-oi29500.txt"],
  "MS-DOCX": ["ms-docx.txt"],
  "MS-XLSX": ["ms-xlsx.txt"],
  "MS-PPTX": ["ms-pptx.txt"],
  "MS-OE376": ["ms-oe376.txt"],
  "MS-ODRAWXML": ["ms-odrawxml.txt"],
  "MS-OFFCRYPTO": ["ms-offcrypto.txt"],
  "OASIS-ODF-1.3": ["odf13-part2-packages.txt", "odf13-part3-schema.txt", "odf13-part4-formula.txt"],
  "OASIS-ODF-1.4": ["odf14-part2-packages.txt", "odf14-part3-schema.txt", "odf14-part4-formula.txt"],
};

export interface Provenance {
  spec?: string;
  ref?: string;
}

export interface FactLike {
  id?: string;
  fact_set?: string;
  provenance?: Provenance[] | Provenance;
}

export interface SpecSectionReport {
  spec: string;
  /** Distinct facts with at least one provenance entry for this spec. */
  factCount: number;
  /** Total provenance entries for this spec. */
  citationCount: number;
  /** Cached gate-text files mapped to this spec (present or not). */
  gateFiles: string[];
  /** Mapped gate-text files that were actually provided. */
  gateFilesPresent: string[];
  /** Distinct 2-level sections cited by facts (ignores top-level-only citations). */
  citedSections: number;
  /** Distinct 2-level sections discovered as headings in the gate text. */
  discoveredSections: number;
  /** Discovered sections that some fact cites. */
  coveredSections: number;
  /** coveredSections / discoveredSections in percent, or null when nothing was parsed. */
  coveragePct: number | null;
  /** Cited 2-level sections that no gate-text heading matched (parse gaps or wrong edition). */
  citedNotInGate: number;
  /** Largest uncovered 2-level sections, ranked by number of discovered sub-clauses. */
  topUncovered: Array<{ section: string; subClauses: number }>;
}

export interface SpecCoverageReport {
  gateTextAvailable: boolean;
  specs: SpecSectionReport[];
}

export interface BuildOptions {
  /** Restrict output to one spec (case-insensitive exact match). */
  spec?: string;
  /** Number of uncovered sections to list per spec. */
  top?: number;
  /** Override the spec→gate-file mapping (defaults to SPEC_GATE_FILES). */
  specGateFiles?: Record<string, string[]>;
}

// A clause number: one or two digits, then up to four dotted groups of up to four digits.
const CLAUSE = String.raw`\d{1,2}(?:\.\d{1,4})*`;
const SECTION_SIGN_RE = new RegExp(String.raw`§\s*(${CLAUSE})(?:\s*[–-]\s*(${CLAUSE}))?(?!\d)`, "g");
const KEYWORD_RE = new RegExp(String.raw`\b(?:[Cc]lause|[Ss]ection)s?\s+(${CLAUSE})(?!\d)`, "g");
const BARE_DOTTED_RE = new RegExp(String.raw`(?<![\w.§\-])(\d{1,2}(?:\.\d{1,4})+)(?![\w])`, "g");

function normalizeClause(raw: string): string {
  return raw.replace(/\.+$/, "");
}

/**
 * Extract every clause number cited in one provenance ref, e.g.
 * "Part 1 §17.3.1.33, §12.8.4" → ["17.3.1.33", "12.8.4"].
 * Recognises "§x", "Clause x", "Section x", ranges like "§7.3.8.1–7.3.8.2",
 * and bare dotted numbers such as "19.3.1". Returns distinct values in order.
 */
export function extractCitedSections(ref: string): string[] {
  const found: string[] = [];
  const add = (raw: string | undefined) => {
    if (!raw) return;
    const clause = normalizeClause(raw);
    if (!found.includes(clause)) found.push(clause);
  };
  for (const m of ref.matchAll(SECTION_SIGN_RE)) {
    add(m[1]);
    add(m[2]);
  }
  for (const m of ref.matchAll(KEYWORD_RE)) add(m[1]);
  for (const m of ref.matchAll(BARE_DOTTED_RE)) add(m[1]);
  return found;
}

/** "17.3.1.33" → "17.3"; top-level "14" → null (not a 2-level section). */
export function twoLevelKey(clause: string): string | null {
  const parts = clause.split(".");
  if (parts.length < 2) return null;
  return `${parts[0]}.${parts[1]}`;
}

// Lines with dot leaders or ellipses are table-of-contents entries, not headings.
const TOC_LEADER_RE = /\.{4,}|…/;
const HEADING_RE = new RegExp(String.raw`^\s*(${CLAUSE})\.?(?:\s+(\S.*?))?\s*$`);

/**
 * Discover clause headings in normative gate text. Accepts lines that start with
 * a clause number, e.g. "17.3.1.33 spacing (...)" or a bare "17.3.1.33" line
 * whose title sits on the next line. A bare top-level number needs a title that
 * starts with a capital letter, so page numbers are not mistaken for sections.
 * Returns distinct clause numbers in document order.
 */
export function parseGateTextSections(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (line.length > 160 || TOC_LEADER_RE.test(line)) continue;
    const m = HEADING_RE.exec(line);
    if (!m) continue;
    const clause = normalizeClause(m[1]);
    const title = m[2];
    const dotted = clause.includes(".");
    if (!dotted && !(title && /^[A-Z]/.test(title))) continue;
    if (/\s\d+$/.test(title ?? "")) continue; // trailing page number
    if (!seen.has(clause)) {
      seen.add(clause);
      out.push(clause);
    }
  }
  return out;
}

function compareClauses(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? -1) - (pb[i] ?? -1);
    if (d !== 0) return d;
  }
  return 0;
}

function provenanceList(fact: FactLike): Provenance[] {
  const pv = fact.provenance;
  if (!pv) return [];
  return Array.isArray(pv) ? pv : [pv];
}

function allSpecs(facts: FactLike[], gateMap: Record<string, string[]>): string[] {
  const names = new Set<string>(Object.keys(gateMap));
  for (const fact of facts) {
    for (const p of provenanceList(fact)) if (p.spec) names.add(p.spec);
  }
  return [...names];
}

/**
 * Build the coverage report from parsed facts and the text of each cached gate
 * file. `gateTexts` maps file name (e.g. "ms-oi29500.txt") to its contents; files
 * that are absent are simply not used.
 */
export function buildSpecCoverageReport(
  facts: FactLike[],
  gateTexts: Record<string, string>,
  options: BuildOptions = {},
): SpecCoverageReport {
  const gateMap = options.specGateFiles ?? SPEC_GATE_FILES;
  const top = options.top ?? 10;
  const wanted = options.spec?.toLowerCase();
  const gateTextAvailable = Object.keys(gateTexts).length > 0;

  const perSpecFacts = new Map<string, Set<string>>();
  const perSpecCitations = new Map<string, number>();
  const perSpecCited = new Map<string, Set<string>>();
  facts.forEach((fact, index) => {
    const factKey = `${fact.fact_set ?? ""}::${fact.id ?? `#${index}`}`;
    for (const p of provenanceList(fact)) {
      if (!p.spec) continue;
      if (!perSpecFacts.has(p.spec)) perSpecFacts.set(p.spec, new Set());
      perSpecFacts.get(p.spec)!.add(factKey);
      perSpecCitations.set(p.spec, (perSpecCitations.get(p.spec) ?? 0) + 1);
      if (!perSpecCited.has(p.spec)) perSpecCited.set(p.spec, new Set());
      const cited = perSpecCited.get(p.spec)!;
      for (const clause of extractCitedSections(p.ref ?? "")) {
        const key = twoLevelKey(clause);
        if (key) cited.add(key);
      }
    }
  });

  const specs: SpecSectionReport[] = [];
  for (const spec of allSpecs(facts, gateMap)) {
    if (wanted && spec.toLowerCase() !== wanted) continue;
    const gateFiles = gateMap[spec] ?? [];
    const gateFilesPresent = gateFiles.filter((f) => gateTexts[f] !== undefined);

    // 2-level key → distinct full clause numbers discovered under it.
    const discovered = new Map<string, Set<string>>();
    for (const file of gateFilesPresent) {
      for (const clause of parseGateTextSections(gateTexts[file])) {
        const key = twoLevelKey(clause);
        if (!key) continue;
        if (!discovered.has(key)) discovered.set(key, new Set());
        discovered.get(key)!.add(clause);
      }
    }

    const cited = perSpecCited.get(spec) ?? new Set<string>();
    const covered = [...discovered.keys()].filter((k) => cited.has(k));
    const uncovered = [...discovered.entries()]
      .filter(([k]) => !cited.has(k))
      .sort((a, b) => b[1].size - a[1].size || compareSections(a[0], b[0]))
      .slice(0, Math.max(0, top))
      .map(([section, clauses]) => ({ section, subClauses: clauses.size }));

    const citedNotInGate = [...cited].filter((k) => !discovered.has(k)).length;

    specs.push({
      spec,
      factCount: perSpecFacts.get(spec)?.size ?? 0,
      citationCount: perSpecCitations.get(spec) ?? 0,
      gateFiles,
      gateFilesPresent,
      citedSections: cited.size,
      discoveredSections: discovered.size,
      coveredSections: covered.length,
      coveragePct:
        discovered.size === 0 ? null : Math.round((covered.length / discovered.size) * 1000) / 10,
      citedNotInGate,
      topUncovered: uncovered,
    });
  }

  specs.sort((a, b) => b.factCount - a.factCount || a.spec.localeCompare(b.spec));
  return { gateTextAvailable, specs };
}

function compareSections(a: string, b: string): number {
  return compareClauses(a, b);
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

interface CliOptions {
  json: boolean;
  spec?: string;
  top: number;
  help: boolean;
}

export function parseCliArgs(argv: string[]): CliOptions {
  const opts: CliOptions = { json: false, top: 10, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      const value = argv[++i];
      if (value === undefined) throw new Error(`${arg} requires a value`);
      return value;
    };
    if (arg === "--json") opts.json = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
    else if (arg === "--spec") opts.spec = next();
    else if (arg.startsWith("--spec=")) opts.spec = arg.slice("--spec=".length);
    else if (arg === "--top") opts.top = parseTop(next());
    else if (arg.startsWith("--top=")) opts.top = parseTop(arg.slice("--top=".length));
    else throw new Error(`unknown argument: ${arg}`);
  }
  return opts;
}

function parseTop(value: string): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) throw new Error(`--top must be a non-negative integer, got "${value}"`);
  return n;
}

const USAGE = `Usage: node tools/dist/spec-coverage-report.js [options]

  --top <N>      Uncovered sections to list per spec (default 10)
  --spec <name>  Only report one spec, e.g. ECMA-376 or MS-OI29500
  --json         Machine-readable output
  --help         Show this help
`;

function loadFactSets(factsDir: string): FactLike[] {
  const facts: FactLike[] = [];
  if (!existsSync(factsDir)) return facts;
  for (const name of readdirSync(factsDir).sort()) {
    if (!name.endsWith(".json")) continue;
    const path = join(factsDir, name);
    if (!statSync(path).isFile()) continue;
    const doc = JSON.parse(readFileSync(path, "utf8")) as { fact_set?: string; facts?: FactLike[] };
    if (!Array.isArray(doc.facts)) continue;
    for (const fact of doc.facts) facts.push({ ...fact, fact_set: doc.fact_set ?? name });
  }
  return facts;
}

function loadGateTexts(gateDir: string): Record<string, string> {
  const texts: Record<string, string> = {};
  if (!existsSync(gateDir)) return texts;
  const wanted = new Set(Object.values(SPEC_GATE_FILES).flat());
  for (const file of wanted) {
    const path = join(gateDir, file);
    if (existsSync(path)) texts[file] = readFileSync(path, "utf8");
  }
  return texts;
}

function formatText(report: SpecCoverageReport, top: number): string {
  const lines: string[] = [];
  if (!report.gateTextAvailable) {
    lines.push(
      "Note: spec-cache/gate-text/ not found or empty; section coverage is unavailable.",
      "      Run `make fetch-specs` to download the normative texts.",
      "",
    );
  }
  for (const s of report.specs) {
    lines.push(`${s.spec}  facts=${s.factCount}  citations=${s.citationCount}`);
    if (s.gateFiles.length === 0) {
      lines.push("  sections: no cached gate text mapped for this spec");
    } else if (s.gateFilesPresent.length === 0) {
      lines.push(`  sections: gate text missing (${s.gateFiles.join(", ")}); run \`make fetch-specs\``);
    } else if (s.discoveredSections === 0) {
      lines.push(`  sections: no headings parsed from ${s.gateFilesPresent.join(", ")}`);
    } else {
      lines.push(
        `  2-level sections: ${s.coveredSections}/${s.discoveredSections} covered (${s.coveragePct}%)` +
          `  cited=${s.citedSections}  cited-not-in-gate=${s.citedNotInGate}`,
      );
      if (s.citedNotInGate > s.coveredSections) {
        lines.push("  warning: most cited sections are absent from the gate text; heading parse may be incomplete");
      }
      if (s.topUncovered.length > 0) {
        lines.push(`  top uncovered (${Math.min(top, s.topUncovered.length)}):`);
        for (const u of s.topUncovered) {
          lines.push(`    §${u.section}  (${u.subClauses} sub-clauses)`);
        }
      }
    }
    lines.push("");
  }
  if (report.specs.length === 0) lines.push("No matching specs.");
  return lines.join("\n");
}

function main(): number {
  let opts: CliOptions;
  try {
    opts = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`${(err as Error).message}\n${USAGE}`);
    return 2;
  }
  if (opts.help) {
    console.log(USAGE);
    return 0;
  }
  const facts = loadFactSets(join(ROOT, "facts"));
  const gateTexts = loadGateTexts(join(ROOT, "spec-cache", "gate-text"));
  const report = buildSpecCoverageReport(facts, gateTexts, { spec: opts.spec, top: opts.top });
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatText(report, opts.top));
  }
  return 0;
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

if (isCliMain()) {
  process.exit(main());
}
