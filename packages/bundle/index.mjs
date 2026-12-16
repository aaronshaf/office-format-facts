import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PACKAGED_BUNDLE = join(HERE, "bundle.json");
const IN_REPO_BUNDLE = join(HERE, "../../dist/office-format-facts.bundle.json");
const IN_REPO_ROOT = join(HERE, "../..");

function cmpAscii(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function listJsonFiles(dir, skip) {
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return [];
  }
  return names
    .filter((name) => name.endsWith(".json") && name !== skip && statSync(join(dir, name)).isFile())
    .map((name) => join(dir, name))
    .sort(cmpAscii);
}

function factSetEntries(bundle) {
  const facts = bundle?.facts ?? {};
  const out = [];
  for (const doc of Object.values(facts)) {
    const factSet = doc?.fact_set ?? "";
    for (const fact of doc?.facts ?? []) {
      out.push({ ...fact, fact_set: factSet });
    }
  }
  return out;
}

function searchableText(fact) {
  const subject = Array.isArray(fact.subject) ? fact.subject.join(" ") : String(fact.subject ?? "");
  const value = typeof fact.value === "string" ? fact.value : JSON.stringify(fact.value);
  const provenance = JSON.stringify(fact.provenance ?? []);
  return [fact.id, subject, value, fact.note ?? "", provenance].join(" ").toLowerCase();
}

function hashSources(repoRoot) {
  const factFiles = listJsonFiles(join(repoRoot, "facts"), "facts.schema.json").map((abs) => [
    `facts/${basename(abs)}`,
    abs,
  ]);
  const mappingFiles = listJsonFiles(join(repoRoot, "mappings"), "mappings.schema.json").map((abs) => [
    `mappings/${basename(abs)}`,
    abs,
  ]);
  const confFiles = listJsonFiles(join(repoRoot, "conformance"), "").map((abs) => [
    `conformance/${basename(abs)}`,
    abs,
  ]);
  const allFiles = [...factFiles, ...mappingFiles, ...confFiles].sort((a, b) => cmpAscii(a[0], b[0]));
  const hash = createHash("sha256");
  for (const [rel, abs] of allFiles) {
    hash.update(`${rel}\0`);
    hash.update(readFileSync(abs));
    hash.update("\n");
  }
  return hash.digest("hex");
}

export function loadBundle(bundlePath) {
  const candidates = bundlePath ? [bundlePath] : [PACKAGED_BUNDLE, IN_REPO_BUNDLE];
  for (const path of candidates) {
    if (existsSync(path)) {
      return JSON.parse(readFileSync(path, "utf8"));
    }
  }
  throw new Error(`bundle not found (tried ${candidates.join(", ")})`);
}

export function verifyBundleSha256(bundle, repoRoot) {
  const root = repoRoot ?? (existsSync(join(IN_REPO_ROOT, "facts")) ? IN_REPO_ROOT : undefined);
  if (!root) {
    throw new Error("verifyBundleSha256 requires repoRoot when source trees are not adjacent to this package");
  }
  const got = hashSources(root);
  if (got !== bundle.sources_sha256) {
    throw new Error(`sources_sha256 mismatch: expected ${bundle.sources_sha256}, got ${got}`);
  }
  return true;
}

export function findFactById(bundle, id) {
  for (const fact of factSetEntries(bundle)) {
    if (fact.id === id) return fact;
  }
  return undefined;
}

export function searchFacts(bundle, query) {
  const needle = String(query ?? "").toLowerCase();
  if (!needle) return [];
  return factSetEntries(bundle).filter((fact) => searchableText(fact).includes(needle));
}

export function listConformanceSuites(bundle) {
  return Object.keys(bundle?.conformance ?? {}).sort(cmpAscii);
}
