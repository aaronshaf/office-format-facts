#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { listFiles } from "./lib/schema.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");

export const CONFIDENCE_LEVELS = [
  "spec-stated",
  "observed-in-LibreOffice",
  "observed-in-Word",
  "inferred",
] as const;

export type ConfidenceLevel = (typeof CONFIDENCE_LEVELS)[number];

export interface Provenance {
  spec: string;
  edition?: string;
  ref: string;
  method?: string;
}

export interface Fact {
  id: string;
  kind: string;
  subject: string | string[];
  value: unknown;
  note?: string;
  viewer_relevance?: string;
  confidence: string;
  needs?: string;
  provenance: Provenance[];
}

export interface QueryableFact extends Fact {
  fact_set: string;
}

export interface QueryOptions {
  id?: string;
  tag?: string;
  spec?: string;
  set?: string;
  confidence?: string;
  needs?: boolean;
  limit?: number;
}

export interface QueryCliOptions {
  id?: string;
  tag?: string;
  spec?: string;
  set?: string;
  confidence?: string;
  needs: boolean;
  jsonl: boolean;
  count: boolean;
  limit?: number;
  help: boolean;
}

export const HELP_TEXT = `Usage: query-facts [options]

  --id <prefix_or_exact>   Match fact id (prefix or exact)
  --tag <query>            Case-insensitive substring across id, subject, value, note, provenance
  --spec <spec>            Match provenance[].spec (e.g. ECMA-376, ISO-32000-2, MS-CFB)
  --set <fact_set>         Match fact_set
  --confidence <level>     spec-stated | observed-in-LibreOffice | observed-in-Word | inferred
  --needs                  Only facts with a non-empty needs field
  --jsonl                  One JSON object per line (fact_set + fact fields)
  --count                  Print match count only
  --limit <N>              Cap displayed results
  --help                   Show this help
`;

function stringifyValue(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function searchableText(fact: QueryableFact): string {
  const subject = Array.isArray(fact.subject) ? fact.subject.join(" ") : String(fact.subject ?? "");
  return [fact.id, subject, stringifyValue(fact.value), fact.note ?? "", stringifyValue(fact.provenance ?? [])]
    .join(" ")
    .toLowerCase();
}

/** Pure filter over in-memory facts. Limit is applied last, after all predicates. */
export function queryFacts(facts: QueryableFact[], options: QueryOptions = {}): QueryableFact[] {
  const tag = options.tag?.toLowerCase();
  const idPrefix = options.id;
  const spec = options.spec;
  const factSet = options.set;
  const confidence = options.confidence;
  const needsOnly = options.needs === true;

  const matched: QueryableFact[] = [];
  for (const fact of facts) {
    if (idPrefix && fact.id !== idPrefix && !fact.id.startsWith(idPrefix)) continue;
    if (factSet && fact.fact_set !== factSet) continue;
    if (confidence && fact.confidence !== confidence) continue;
    if (needsOnly && !(typeof fact.needs === "string" && fact.needs.trim() !== "")) continue;
    if (spec && !(fact.provenance ?? []).some((p) => p.spec === spec)) continue;
    if (tag && !searchableText(fact).includes(tag)) continue;
    matched.push(fact);
  }

  if (options.limit !== undefined) {
    return matched.slice(0, options.limit);
  }
  return matched;
}

export function formatFactJsonl(fact: QueryableFact): string {
  return JSON.stringify(fact);
}

export function loadFacts(factsDir = join(ROOT, "facts")): QueryableFact[] {
  const factFiles = listFiles(factsDir, ".json").filter((p) => !p.endsWith("facts.schema.json"));
  const out: QueryableFact[] = [];
  for (const abs of factFiles) {
    const parsed = JSON.parse(readFileSync(abs, "utf8")) as { fact_set?: string; facts?: Fact[] };
    const factSet = parsed.fact_set ?? basename(abs, ".json");
    for (const fact of parsed.facts ?? []) {
      out.push({ ...fact, fact_set: factSet });
    }
  }
  return out;
}

function takeValue(argv: string[], i: number, flag: string): [string, number] {
  const a = argv[i];
  if (a.startsWith(`${flag}=`)) {
    const v = a.slice(flag.length + 1);
    if (!v) throw new Error(`${flag} requires a value`);
    return [v, i];
  }
  const v = argv[i + 1];
  if (v === undefined || v.startsWith("-")) throw new Error(`${flag} requires a value`);
  return [v, i + 1];
}

export function parseQueryArgs(argv: string[]): QueryCliOptions {
  const out: QueryCliOptions = { needs: false, jsonl: false, count: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") {
      out.help = true;
      continue;
    }
    if (a === "--needs") {
      out.needs = true;
      continue;
    }
    if (a === "--jsonl") {
      out.jsonl = true;
      continue;
    }
    if (a === "--count") {
      out.count = true;
      continue;
    }
    if (a === "--id" || a.startsWith("--id=")) {
      const [v, ni] = takeValue(argv, i, "--id");
      out.id = v;
      i = ni;
      continue;
    }
    if (a === "--tag" || a.startsWith("--tag=")) {
      const [v, ni] = takeValue(argv, i, "--tag");
      out.tag = v;
      i = ni;
      continue;
    }
    if (a === "--spec" || a.startsWith("--spec=")) {
      const [v, ni] = takeValue(argv, i, "--spec");
      out.spec = v;
      i = ni;
      continue;
    }
    if (a === "--set" || a.startsWith("--set=")) {
      const [v, ni] = takeValue(argv, i, "--set");
      out.set = v;
      i = ni;
      continue;
    }
    if (a === "--confidence" || a.startsWith("--confidence=")) {
      const [v, ni] = takeValue(argv, i, "--confidence");
      if (!(CONFIDENCE_LEVELS as readonly string[]).includes(v)) {
        throw new Error(`--confidence must be one of: ${CONFIDENCE_LEVELS.join(", ")}`);
      }
      out.confidence = v;
      i = ni;
      continue;
    }
    if (a === "--limit" || a.startsWith("--limit=")) {
      const [v, ni] = takeValue(argv, i, "--limit");
      const n = Number.parseInt(v, 10);
      if (!Number.isInteger(n) || n < 0) throw new Error(`--limit must be a non-negative integer`);
      out.limit = n;
      i = ni;
      continue;
    }
    throw new Error(`unknown argument: ${a}`);
  }
  return out;
}

function formatHuman(fact: QueryableFact): string {
  return `${fact.id}\t${fact.fact_set}\t${fact.confidence}`;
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

function main(): number {
  let opts: QueryCliOptions;
  try {
    opts = parseQueryArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    console.error(HELP_TEXT);
    return 2;
  }
  if (opts.help) {
    console.log(HELP_TEXT.trimEnd());
    return 0;
  }

  const facts = loadFacts();
  const { limit, count, jsonl, help: _help, ...filters } = opts;
  const matched = queryFacts(facts, filters);
  if (count) {
    console.log(String(matched.length));
    return 0;
  }
  const displayed = limit !== undefined ? matched.slice(0, limit) : matched;
  for (const fact of displayed) {
    console.log(jsonl ? formatFactJsonl(fact) : formatHuman(fact));
  }
  return 0;
}

if (isCliMain()) {
  process.exit(main());
}
