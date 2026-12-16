import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SOURCES } from "./fetch-specs.js";
import { cmpAscii, listFiles } from "./lib/schema.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const GATE = join(ROOT, "spec-cache", "gate-text");
const PAGES = join(ROOT, "pages");
const FACTS = join(ROOT, "facts");
const MAPPINGS = join(ROOT, "mappings");

const ALLOW_TOKEN = new Set([
  "http",
  "schemas",
  "openxmlformats",
  "org",
  "wordprocessingml",
  "2006",
  "main",
  "urn",
  "oasis",
  "names",
  "tc",
  "opendocument",
  "xmlns",
  "text",
  "table",
  "style",
  "office",
  "fo",
  "purl",
  "oclc",
  "ooxml",
  "1",
  "0",
  "application",
  "vnd",
  "officedocument",
  "document",
  "styles",
  "numbering",
  "settings",
  "fonttable",
  "theme",
  "relationships",
  "package",
  "xml",
]);

const SKIP_JSON_KEYS = new Set([
  "$schema",
  "id",
  "kind",
  "confidence",
  "direction",
  "fidelity",
  "viewer_impact",
  "provenance",
]);

const ALLOW_8GRAM_PHRASES = new Set([
  "http schemas openxmlformats org",
  "urn oasis names tc",
  "wordprocessingml 2006 main",
  "opendocument xmlns text",
  "style font weight asian",
  "style font size complex",
]);

const NS = [5, 8, 12] as const;
const RUN_MAX = 12;
const C8_MAX = 0.02;

function words(t: string): string[] {
  return t.toLowerCase().match(/[a-z0-9]+(?:[:'][a-z0-9]+)*/g) ?? [];
}

function proseOnly(md: string): string {
  return md
    .replace(/^---[\s\S]*?---/, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]*`/g, " ");
}

function allow8gram(g: string): boolean {
  const toks = g.split(" ");
  if (toks.length !== 8) return false;
  if (ALLOW_8GRAM_PHRASES.has(g)) return true;
  return toks.every((t) => ALLOW_TOKEN.has(t));
}

function iterStrings(obj: unknown, prefix = "", skipMeta = true): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      out.push(...iterStrings(obj[i], `${prefix}[${i}]`, skipMeta));
    }
  } else if (obj !== null && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (skipMeta && SKIP_JSON_KEYS.has(k)) continue;
      out.push(...iterStrings(v, prefix ? `${prefix}.${k}` : k, skipMeta && k !== "value"));
    }
  } else if (typeof obj === "string" && obj.trim()) {
    out.push([prefix || "value", obj]);
  }
  return out;
}

/** Parse `--files`, `--only`, or positional paths. `null` means scan the full corpus. */
export function parseSimilarityFiles(argv: string[]): string[] | null {
  const files: string[] = [];
  let sawFilterFlag = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--only" || arg === "--files") {
      sawFilterFlag = true;
      i++;
      while (i < argv.length && !argv[i].startsWith("--")) {
        files.push(...argv[i].split(",").map((s) => s.trim()).filter(Boolean));
        i++;
      }
      i--;
    } else if (!arg.startsWith("-")) {
      files.push(...arg.split(",").map((s) => s.trim()).filter(Boolean));
    }
  }
  if (sawFilterFlag || files.length > 0) return files;
  return null;
}

function collectTargets(only: string[]): Array<[string, string]> {
  const targets: Array<[string, string]> = [];
  if (only.length > 0) {
    for (const p of only) {
      const abs = isAbsolute(p) ? p : join(ROOT, p);
      if (!existsSync(abs) || !statSync(abs).isFile()) continue;
      if (abs.endsWith(".md") && !abs.endsWith("_generated_inventory.md")) {
        const md = readFileSync(abs, "utf8");
        const base = basename(abs);
        targets.push([`${base} [full page]`, md]);
        targets.push([`${base} [prose only]`, proseOnly(md)]);
      } else if (abs.endsWith(".json")) {
        const data = JSON.parse(readFileSync(abs, "utf8"));
        const base = basename(abs);
        for (const [field, text] of iterStrings(data)) {
          targets.push([`${base}:${field}`, text]);
        }
      }
    }
    return targets;
  }

  for (const f of listFiles(PAGES, ".md")) {
    if (f.endsWith("_generated_inventory.md")) continue;
    const md = readFileSync(f, "utf8");
    const base = basename(f);
    targets.push([`${base} [full page]`, md]);
    targets.push([`${base} [prose only]`, proseOnly(md)]);
  }
  for (const f of listFiles(FACTS, ".json")) {
    if (f.endsWith("facts.schema.json")) continue;
    const data = JSON.parse(readFileSync(f, "utf8"));
    const base = basename(f);
    for (const [field, text] of iterStrings(data)) {
      targets.push([`${base}:${field}`, text]);
    }
  }
  for (const f of listFiles(MAPPINGS, ".json")) {
    const data = JSON.parse(readFileSync(f, "utf8"));
    const base = basename(f);
    for (const [field, text] of iterStrings(data)) {
      targets.push([`${base}:${field}`, text]);
    }
  }
  return targets;
}

function gramAt(w: string[], i: number, n: number): string | null {
  if (i + n > w.length) return null;
  let s = w[i];
  for (let k = 1; k < n; k++) s += " " + w[i + k];
  return s;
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
  const parsed = parseSimilarityFiles(process.argv.slice(2));
  if (parsed && parsed.length === 0) {
    console.error("no files given to --files / --only");
    return 2;
  }
  const only = parsed ?? [];

  if (!existsSync(GATE) || !statSync(GATE).isDirectory()) {
    console.error("spec-cache/gate-text missing; run: make fetch-specs");
    return 2;
  }
  const specPaths = listFiles(GATE, ".txt");
  if (specPaths.length === 0) {
    console.error("empty gate-text corpus");
    return 2;
  }
  const missing = SOURCES.map(([s]) => s).filter((stem) => !existsSync(join(GATE, stem)));
  if (missing.length > 0) {
    console.error(`spec-cache/gate-text incomplete (missing: ${missing.join(", ")}); run: make fetch-specs`);
    return 2;
  }

  const targets = collectTargets(only);
  if (targets.length === 0) {
    console.error("no targets to scan");
    return 2;
  }

  const labelWords = new Map<string, string[]>();
  const ngramSets = new Map<string, Map<number, Set<string>>>();
  const fivePos = new Map<string, Map<string, number[]>>();
  const rev = new Map<number, Map<string, string[]>>();
  for (const n of NS) rev.set(n, new Map());

  for (const [label, text] of targets) {
    const pw = words(text);
    labelWords.set(label, pw);
    const nMap = new Map<number, Set<string>>();
    const fp = new Map<string, number[]>();
    for (const n of NS) {
      const s = new Set<string>();
      for (let i = 0; i <= pw.length - n; i++) {
        const g = gramAt(pw, i, n)!;
        s.add(g);
        if (n === 5) {
          let lst = fp.get(g);
          if (!lst) {
            lst = [];
            fp.set(g, lst);
          }
          lst.push(i);
        }
      }
      nMap.set(n, s);
      const rn = rev.get(n)!;
      for (const g of s) {
        if (n === 8 && allow8gram(g)) continue;
        let lst = rn.get(g);
        if (!lst) {
          lst = [];
          rn.set(g, lst);
        }
        lst.push(label);
      }
    }
    ngramSets.set(label, nMap);
    fivePos.set(label, fp);
  }

  const seen = new Map<string, Map<number, Set<string>>>();
  const bestRun = new Map<string, number>();
  const bestEx = new Map<string, string>();
  for (const [lb] of targets) {
    seen.set(
      lb,
      new Map<number, Set<string>>([
        [5, new Set()],
        [8, new Set()],
        [12, new Set()],
      ])
    );
    bestRun.set(lb, 0);
    bestEx.set(lb, "");
  }

  const rev5 = rev.get(5)!;
  const rev8 = rev.get(8)!;
  const rev12 = rev.get(12)!;

  for (const sp of specPaths) {
    const sw = words(readFileSync(sp, "utf8"));
    for (let j = 0; j < sw.length; j++) {
      const g5 = gramAt(sw, j, 5);
      if (!g5) break;
      const lbs5 = rev5.get(g5);
      if (lbs5) {
        for (const lb of lbs5) {
          seen.get(lb)!.get(5)!.add(g5);
          const pw = labelWords.get(lb)!;
          for (const i of fivePos.get(lb)!.get(g5) ?? []) {
            let k = 0;
            while (i + k < pw.length && j + k < sw.length && pw[i + k] === sw[j + k] && k < RUN_MAX + 4) {
              k++;
            }
            if (k > bestRun.get(lb)!) {
              bestRun.set(lb, k);
              bestEx.set(lb, pw.slice(i, i + k).join(" "));
            }
          }
        }
      }
      const g8 = gramAt(sw, j, 8);
      if (g8) {
        const lbs8 = rev8.get(g8);
        if (lbs8) for (const lb of lbs8) seen.get(lb)!.get(8)!.add(g8);
      }
      const g12 = gramAt(sw, j, 12);
      if (g12) {
        const lbs12 = rev12.get(g12);
        if (lbs12) for (const lb of lbs12) seen.get(lb)!.get(12)!.add(g12);
      }
    }
  }

  const results: Array<Record<string, unknown>> = [];
  let maxC8 = 0;
  let maxRun = 0;
  const failed: string[] = [];

  for (const [label] of targets) {
    const pw = labelWords.get(label)!;
    const lbSeen = seen.get(label)!;
    const r: Record<string, unknown> = { label, words: pw.length };
    for (const n of NS) {
      const total = Math.max(1, pw.length - n + 1);
      const sn = lbSeen.get(n)!;
      let hits = 0;
      for (let i = 0; i <= pw.length - n; i++) {
        if (sn.has(gramAt(pw, i, n)!)) hits++;
      }
      r[`containment_${n}gram`] = Math.round((hits / total) * 10000) / 10000;
      if (n === 8) r.sample_8gram_hits = Array.from(sn).sort(cmpAscii).slice(0, 8);
    }
    const rl = bestRun.get(label)!;
    r.longest_shared_run_words = rl;
    r.longest_shared_run = bestEx.get(label)!;
    const c8 = r.containment_8gram as number;
    const gate = c8 <= C8_MAX && rl <= RUN_MAX ? "PASS" : "FAIL";
    r.gate = gate;
    results.push(r);
    maxC8 = Math.max(maxC8, c8);
    maxRun = Math.max(maxRun, rl);
    console.log(`${gate}  ${label.slice(0, 56).padEnd(56, " ")}  c8=${c8.toFixed(3)}  run=${rl}`);
    if (gate === "FAIL") failed.push(label);
  }

  mkdirSync(join(ROOT, "reports"), { recursive: true });
  const sourceCorpus: Record<string, number> = {};
  for (const sp of specPaths) sourceCorpus[basename(sp)] = statSync(sp).size;
  writeFileSync(
    join(ROOT, "reports", "similarity.json"),
    JSON.stringify(
      {
        source_corpus: sourceCorpus,
        thresholds: { containment_8gram_max: C8_MAX, longest_shared_run_max: RUN_MAX },
        results,
        summary: { max_containment_8gram: maxC8, max_longest_shared_run_words: maxRun },
      },
      null,
      1
    )
  );

  if (failed.length > 0) {
    console.error(`FAIL similarity gate: ${failed.length} target(s)`);
    for (const f of failed.slice(0, 20)) console.error(`  - ${f}`);
    return 1;
  }
  console.log(`PASS similarity (max c8=${maxC8}, max run=${maxRun})`);
  return 0;
}

if (isCliMain()) {
  process.exit(main());
}
