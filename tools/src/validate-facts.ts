import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateTraceabilityMappings } from "./lib/traceability.js";
import { cmpAscii, listFiles, parseFrontmatter, validateSchema, type JsonSchema } from "./lib/schema.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");

export function loadConformanceFilesFromHarness(): string[] {
  const tsRun = readFileSync(join(ROOT, "harness", "typescript", "src", "run.ts"), "utf8");
  const m = /export const SUITE_FILES = \[([\s\S]*?)\] as const;/.exec(tsRun);
  if (!m) {
    throw new Error("Could not extract SUITE_FILES from harness/typescript/src/run.ts");
  }
  const files: string[] = [];
  const re = /"([^"]+\.json)"/g;
  let item: RegExpExecArray | null;
  while ((item = re.exec(m[1])) !== null) {
    files.push(item[1]);
  }
  return files;
}

interface FactEntry {
  id?: string;
  confidence?: string;
  provenance?: Array<{ spec?: string; ref?: string }>;
}

interface FactFile {
  fact_set?: string;
  facts?: FactEntry[];
}

function loadAllFacts(): { idOwners: Map<string, string>; loaded: Map<string, FactFile> } {
  const factFiles = listFiles(join(ROOT, "facts"), ".json").filter((p) => !p.endsWith("facts.schema.json"));
  const idOwners = new Map<string, string>();
  const factSetOwners = new Map<string, string>();
  const loaded = new Map<string, FactFile>();
  const errors: string[] = [];

  for (const path of factFiles) {
    const rel = relative(ROOT, path);
    const data = JSON.parse(readFileSync(path, "utf8")) as FactFile;
    loaded.set(rel, data);
    if (data.fact_set) {
      const prev = factSetOwners.get(data.fact_set);
      if (prev) {
        errors.push(`duplicate fact_set '${data.fact_set}' in ${rel} (already in ${prev})`);
      } else {
        factSetOwners.set(data.fact_set, rel);
      }
    }
    for (const fact of data.facts ?? []) {
      if (!fact.id) continue;
      const prev = idOwners.get(fact.id);
      if (prev) {
        errors.push(`duplicate fact id '${fact.id}' in ${rel} (already in ${prev})`);
      } else {
        idOwners.set(fact.id, rel);
      }
    }
  }
  if (errors.length > 0) {
    throw new Error(errors.join("; "));
  }
  return { idOwners, loaded };
}

function checkFactData(data: FactFile, schema: JsonSchema, rel: string): void {
  validateSchema(data, schema, schema, rel);
  for (const fact of data.facts ?? []) {
    if (fact.confidence === "observed-in-Word") {
      const provs = fact.provenance ?? [];
      if (!provs.some((p) => p.spec === "observation")) {
        throw new Error(
          `${rel}: fact '${fact.id}' has confidence 'observed-in-Word' without a provenance entry with spec == 'observation'`
        );
      }
    }
  }
}

function checkPageFrontmatter(mdPath: string, knownFactIds: Set<string>): { id: string; refs: Set<string>; tests: string[] } {
  const rel = relative(ROOT, mdPath);
  const fm = parseFrontmatter(mdPath, ROOT);
  if ("license" in fm) {
    throw new Error(`${rel}: per-file frontmatter 'license' is disallowed (see README/LICENSE)`);
  }
  for (const req of ["id", "title", "format", "written_from"]) {
    const val = fm[req];
    if (typeof val !== "string" || !val.trim()) {
      throw new Error(`${rel}: frontmatter '${req}' must be a non-empty string`);
    }
  }
  const refs = new Set<string>();
  const factsList = fm.facts;
  if (!Array.isArray(factsList) || factsList.length === 0) {
    throw new Error(`${rel}: frontmatter 'facts' must be a non-empty list`);
  }
  for (const fid of factsList) {
    if (typeof fid !== "string" || !knownFactIds.has(fid)) {
      throw new Error(`${rel}: unknown fact id '${String(fid)}' in frontmatter`);
    }
    refs.add(fid);
  }
  const testsList = fm.tests ?? [];
  if (!Array.isArray(testsList)) {
    throw new Error(`${rel}: frontmatter 'tests' must be a list`);
  }
  const tests: string[] = [];
  for (const t of testsList) {
    const testRel = String(t);
    const abs = join(ROOT, testRel);
    if (!existsSync(abs) || !statSync(abs).isFile()) {
      throw new Error(`${rel}: test path does not exist on disk: ${testRel}`);
    }
    tests.push(testRel);
  }
  return { id: String(fm.id), refs, tests };
}

function checkConformanceSuites(): number {
  const cdir = join(ROOT, "conformance");
  const actual = listFiles(cdir, ".json").map((p) => basename(p));
  const expected = loadConformanceFilesFromHarness();
  const actualSet = new Set(actual);
  const expectedSet = new Set(expected);
  const missing = expected.filter((x) => !actualSet.has(x)).sort(cmpAscii);
  const extra = actual.filter((x) => !expectedSet.has(x)).sort(cmpAscii);
  if (missing.length > 0 || extra.length > 0) {
    throw new Error(
      `conformance/ files out of sync with harness SUITE_FILES: missing=${JSON.stringify(missing)}, extra=${JSON.stringify(extra)}`
    );
  }
  for (const fname of actual) {
    const rel = join("conformance", fname);
    const data = JSON.parse(readFileSync(join(cdir, fname), "utf8")) as Record<string, unknown>;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error(`${rel}: root must be an object`);
    }
    if ("license" in data) {
      throw new Error(`${rel}: per-file 'license' field is disallowed (see README/LICENSE)`);
    }
    const keys = Object.keys(data).sort(cmpAscii);
    if (JSON.stringify(keys) !== JSON.stringify(["cases", "source", "suite"])) {
      throw new Error(`${rel}: unexpected keys ${JSON.stringify(keys)}`);
    }
    if (typeof data.suite !== "string" || !data.suite.trim()) {
      throw new Error(`${rel}: 'suite' must be a non-empty string`);
    }
    if (typeof data.source !== "string" || !data.source.trim()) {
      throw new Error(`${rel}: 'source' must be a non-empty string`);
    }
    const cases = data.cases;
    if (!Array.isArray(cases) || cases.length === 0) {
      throw new Error(`${rel}: 'cases' must be a non-empty list`);
    }
    const seenIds = new Set<string>();
    for (const c of cases) {
      if (!c || typeof c !== "object" || Array.isArray(c)) {
        throw new Error(`${rel}: malformed case entry`);
      }
      const cKeys = Object.keys(c as Record<string, unknown>).sort(cmpAscii);
      if (JSON.stringify(cKeys) !== JSON.stringify(["expected", "id", "input"])) {
        throw new Error(`${rel}: malformed case keys ${JSON.stringify(cKeys)}`);
      }
      const cid = (c as { id?: unknown }).id;
      if (typeof cid !== "string" || !cid.trim()) {
        throw new Error(`${rel}: empty case id`);
      }
      if (seenIds.has(cid)) {
        throw new Error(`${rel}: duplicate case id '${cid}'`);
      }
      seenIds.add(cid);
    }
  }
  return actual.length;
}

function checkCorpusLinks(loadedFacts: Map<string, FactFile>, testedPaths: Set<string>): number {
  const dirs: Array<[string, string]> = [
    ["docx", ".docx"],
    ["odt", ".odt"],
    ["xlsx", ".xlsx"],
    ["ods", ".ods"],
    ["pptx", ".pptx"],
    ["odp", ".odp"],
    ["pdf", ".pdf"],
  ];
  const fixtures: string[] = [];
  for (const [sub, ext] of dirs) {
    for (const p of listFiles(join(ROOT, "corpus", sub), ext)) {
      fixtures.push(relative(ROOT, p));
    }
  }
  fixtures.sort(cmpAscii);
  const stems = new Set(fixtures.map((f) => basename(f, extname(f))));
  const orphans = fixtures.filter((f) => !basename(f).startsWith("alloy-") && !testedPaths.has(f));
  if (orphans.length > 0) {
    throw new Error(`orphaned corpus fixtures not listed in any page 'tests:': ${JSON.stringify(orphans)}`);
  }
  for (const [rel, data] of Array.from(loadedFacts.entries()).sort((a, b) => cmpAscii(a[0], b[0]))) {
    for (const fact of data.facts ?? []) {
      for (const prov of fact.provenance ?? []) {
        if (prov.spec !== "corpus") continue;
        const ref = prov.ref ?? "";
        const matches = ref.match(/\b[tspd]\d\d-[A-Za-z0-9-]+/g) ?? [];
        for (const tok of matches) {
          if (!stems.has(tok)) {
            throw new Error(`${rel}: fact '${fact.id}' cites unknown corpus fixture '${tok}'`);
          }
        }
      }
    }
  }
  return fixtures.length;
}

function checkAlloyGitignore(): number {
  const gitignorePath = join(ROOT, ".gitignore");
  const lines = new Set(
    readFileSync(gitignorePath, "utf8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
  );
  const alsFiles = listFiles(join(ROOT, "formal", "alloy"), ".als");
  for (const als of alsFiles) {
    const stem = basename(als, ".als");
    const expected = `formal/alloy/${stem}/`;
    if (!lines.has(expected)) {
      throw new Error(`.gitignore missing Alloy output dir '${expected}' for ${relative(ROOT, als)}`);
    }
  }
  return alsFiles.length;
}

function checkNoLicenseMentionsOutsideReadme(): number {
  const candidates = [
    join(ROOT, "CONTRIBUTING.md"),
    ...listFiles(join(ROOT, "docs"), ".md"),
    ...listFiles(join(ROOT, "pages"), ".md"),
    ...listFiles(join(ROOT, "observations"), ".md"),
  ];
  const forbidden = /\b(license|cc0|cc-0|public[- ]domain|apache[- ]2(?:\.0)?|spdx-license-identifier)\b/i;
  for (const p of candidates) {
    const text = readFileSync(p, "utf8");
    const m = forbidden.exec(text);
    if (m) {
      throw new Error(`${relative(ROOT, p)}: forbidden license/public-domain mention '${m[0]}' outside README.md/LICENSE`);
    }
  }
  return candidates.length;
}

function assertNoLicenseKeys(node: unknown, pathLabel: string): void {
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      assertNoLicenseKeys(node[i], `${pathLabel}[${i}]`);
    }
    return;
  }
  if (node !== null && typeof node === "object") {
    const obj = node as Record<string, unknown>;
    if (Object.prototype.hasOwnProperty.call(obj, "license")) {
      throw new Error(`unexpected "license" key in bundle at ${pathLabel}`);
    }
    for (const [k, v] of Object.entries(obj)) {
      assertNoLicenseKeys(v, `${pathLabel}.${k}`);
    }
  }
}

function checkBundleIntegrity(): void {
  const bundlePath = join(ROOT, "dist", "office-format-facts.bundle.json");
  const bundle = JSON.parse(readFileSync(bundlePath, "utf8")) as {
    bundle_version?: unknown;
    sources_sha256?: unknown;
    counts?: {
      fact_sets?: unknown;
      facts?: unknown;
      mappings?: unknown;
      conformance_suites?: unknown;
      conformance_cases?: unknown;
    };
  };
  if (bundle.bundle_version !== 1) {
    throw new Error(`unexpected bundle_version: ${String(bundle.bundle_version)}`);
  }
  assertNoLicenseKeys(bundle, "bundle");

  const factFiles = listFiles(join(ROOT, "facts"), ".json").filter((p) => !p.endsWith("facts.schema.json"));
  const mappingFiles = listFiles(join(ROOT, "mappings"), ".json").filter(
    (p) => !p.endsWith("mappings.schema.json")
  );
  const confFiles = listFiles(join(ROOT, "conformance"), ".json");

  const allFiles = [...factFiles, ...mappingFiles, ...confFiles].sort((a, b) =>
    cmpAscii(relative(ROOT, a), relative(ROOT, b))
  );
  const hash = createHash("sha256");
  for (const abs of allFiles) {
    const rel = relative(ROOT, abs).replace(/\\/g, "/");
    hash.update(`${rel}\0`);
    hash.update(readFileSync(abs));
    hash.update("\n");
  }
  const gotSha = hash.digest("hex");
  if (bundle.sources_sha256 !== gotSha) {
    throw new Error(`bundle sources_sha256 mismatch: expected ${gotSha}, got ${String(bundle.sources_sha256)}`);
  }

  let totalFacts = 0;
  for (const abs of factFiles) {
    const parsed = JSON.parse(readFileSync(abs, "utf8")) as { facts?: unknown[] };
    totalFacts += parsed.facts?.length ?? 0;
  }
  let totalCases = 0;
  for (const abs of confFiles) {
    const parsed = JSON.parse(readFileSync(abs, "utf8")) as { cases?: unknown[] };
    totalCases += parsed.cases?.length ?? 0;
  }

  const expectedCounts = {
    fact_sets: factFiles.length,
    facts: totalFacts,
    mappings: mappingFiles.length,
    conformance_suites: confFiles.length,
    conformance_cases: totalCases,
  };
  for (const [k, exp] of Object.entries(expectedCounts)) {
    const got = bundle.counts?.[k as keyof typeof expectedCounts];
    if (got !== exp) {
      throw new Error(`bundle counts.${k} mismatch: expected ${exp}, got ${String(got)}`);
    }
  }
}

function main(): number {
  const factSchema = JSON.parse(readFileSync(join(ROOT, "facts", "facts.schema.json"), "utf8")) as JsonSchema;
  const mappingSchema = JSON.parse(readFileSync(join(ROOT, "mappings", "mappings.schema.json"), "utf8")) as JsonSchema;

  const rawArgs = process.argv.slice(2);
  const runAll = rawArgs.includes("--all");
  const checkBundle = rawArgs.includes("--check-bundle");
  const args = rawArgs.filter((a) => !a.startsWith("-"));

  if (checkBundle && !runAll && args.length === 0) {
    checkBundleIntegrity();
    console.log("OK  dist/office-format-facts.bundle.json");
    return 0;
  }

  const { idOwners, loaded } = loadAllFacts();
  const knownFactIds = new Set(idOwners.keys());

  if (args.length > 0 && !runAll) {
    let okFacts = 0;
    let okMappings = 0;
    let okPages = 0;
    for (const arg of args) {
      const p = isAbsolute(arg) ? arg : join(ROOT, arg);
      const rel = relative(ROOT, p);
      if (!existsSync(p) || !statSync(p).isFile()) {
        console.error(`skip missing ${rel}`);
        continue;
      }
      if (rel.startsWith(`facts/`) && rel.endsWith(".json")) {
        if (rel.endsWith("facts.schema.json")) continue;
        const data = loaded.get(rel) ?? (JSON.parse(readFileSync(p, "utf8")) as FactFile);
        checkFactData(data, factSchema, rel);
        console.log(`OK  ${rel}`);
        okFacts++;
      } else if (rel.startsWith(`mappings/`) && rel.endsWith(".json")) {
        if (rel.endsWith("mappings.schema.json")) continue;
        const data = JSON.parse(readFileSync(p, "utf8")) as unknown;
        validateSchema(data, mappingSchema, mappingSchema, rel);
        console.log(`OK  ${rel}`);
        okMappings++;
      } else if (rel.startsWith(`pages/`) && rel.endsWith(".md")) {
        if (basename(rel) === "_generated_inventory.md") continue;
        checkPageFrontmatter(p, knownFactIds);
        console.log(`OK  ${rel}`);
        okPages++;
      }
    }
    console.log(`validated ${okFacts} fact, ${okMappings} mapping, ${okPages} page file(s)`);
    return 0;
  }

  for (const [rel, data] of Array.from(loaded.entries()).sort((a, b) => cmpAscii(a[0], b[0]))) {
    checkFactData(data, factSchema, rel);
    console.log(`OK  ${rel}`);
  }

  const mappingFiles = listFiles(join(ROOT, "mappings"), ".json").filter((p) => !p.endsWith("mappings.schema.json"));
  const seenMappings = new Map<string, string>();
  for (const p of mappingFiles) {
    const rel = relative(ROOT, p);
    const data = JSON.parse(readFileSync(p, "utf8")) as { mapping: string };
    validateSchema(data, mappingSchema, mappingSchema, rel);
    const prev = seenMappings.get(data.mapping);
    if (prev) {
      throw new Error(`duplicate mapping name '${data.mapping}' in ${rel} (already in ${prev})`);
    }
    seenMappings.set(data.mapping, rel);
    console.log(`OK  ${rel}`);
  }

  const pageFiles = listFiles(join(ROOT, "pages"), ".md").filter((p) => basename(p) !== "_generated_inventory.md");
  const coveredFactIds = new Set<string>();
  const testedPaths = new Set<string>();
  const seenPageIds = new Map<string, string>();
  for (const p of pageFiles) {
    const rel = relative(ROOT, p);
    const { id, refs, tests } = checkPageFrontmatter(p, knownFactIds);
    const prev = seenPageIds.get(id);
    if (prev) {
      throw new Error(`duplicate page id '${id}' in ${rel} (already in ${prev})`);
    }
    seenPageIds.set(id, rel);
    for (const fid of refs) coveredFactIds.add(fid);
    for (const t of tests) testedPaths.add(t);
    console.log(`OK  ${rel}`);
  }

  const orphaned = Array.from(knownFactIds).filter((id) => !coveredFactIds.has(id)).sort(cmpAscii);
  if (orphaned.length > 0) {
    throw new Error(`orphaned fact IDs not referenced in any page frontmatter: ${JSON.stringify(orphaned)}`);
  }

  const fixtureCount = checkCorpusLinks(loaded, testedPaths);
  const suiteCount = checkConformanceSuites();
  validateTraceabilityMappings();
  const alloyCount = checkAlloyGitignore();
  const mdPolicyCount = checkNoLicenseMentionsOutsideReadme();
  if (checkBundle) {
    checkBundleIntegrity();
    console.log("OK  dist/office-format-facts.bundle.json");
  }
  console.log(
    `validated ${loaded.size} fact file(s) (${knownFactIds.size} unique facts), ` +
      `${mappingFiles.length} mapping file(s), ${pageFiles.length} page(s), ` +
      `${suiteCount} conformance suite(s), ${fixtureCount} corpus fixture(s), ` +
      `${alloyCount} Alloy .gitignore rule(s), ${mdPolicyCount} clean doc(s), 0 orphans`
  );
  return 0;
}

try {
  process.exit(main());
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
