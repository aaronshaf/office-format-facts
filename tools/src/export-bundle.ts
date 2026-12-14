import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cmpAscii, listFiles } from "./lib/schema.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const OUT = join(ROOT, "dist", "office-format-facts.bundle.json");

function main(): void {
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
  const sourcesSha256 = hash.digest("hex");

  const facts: Record<string, unknown> = {};
  let totalFacts = 0;
  for (const abs of factFiles) {
    const key = basename(abs, ".json");
    const parsed = JSON.parse(readFileSync(abs, "utf8")) as { facts?: unknown[] };
    facts[key] = parsed;
    totalFacts += parsed.facts?.length ?? 0;
  }

  const mappings: Record<string, unknown> = {};
  for (const abs of mappingFiles) {
    const key = basename(abs, ".json");
    mappings[key] = JSON.parse(readFileSync(abs, "utf8"));
  }

  const conformance: Record<string, unknown> = {};
  let totalCases = 0;
  for (const abs of confFiles) {
    const key = basename(abs, ".json");
    const parsed = JSON.parse(readFileSync(abs, "utf8")) as { cases?: unknown[] };
    conformance[key] = parsed;
    totalCases += parsed.cases?.length ?? 0;
  }

  const bundle = {
    bundle_version: 1,
    sources_sha256: sourcesSha256,
    counts: {
      fact_sets: factFiles.length,
      facts: totalFacts,
      mappings: mappingFiles.length,
      conformance_suites: confFiles.length,
      conformance_cases: totalCases,
    },
    facts,
    mappings,
    conformance,
  };

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify(bundle, null, 2)}\n`);
  console.log(`wrote ${OUT} (sha256=${sourcesSha256.slice(0, 12)}...)`);
}

main();
