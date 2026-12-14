import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

type Case = { id: string; input: unknown; expected: unknown };
type Suite = { suite: string; cases: Case[] };

const here = dirname(fileURLToPath(import.meta.url));
const conformanceDir = join(here, "../../../conformance");

function stubEvaluate(_suite: string, input: unknown): unknown {
  return input;
}

function runSuite(file: string): number {
  const data = JSON.parse(readFileSync(join(conformanceDir, file), "utf8")) as Suite;
  let fails = 0;
  for (const c of data.cases) {
    const got = stubEvaluate(data.suite, c.input);
    if (JSON.stringify(got) !== JSON.stringify(c.expected)) {
      console.error(`FAIL ${c.id}`);
      fails++;
    }
  }
  return fails;
}

const total =
  runSuite("units.json") + runSuite("opc.json") + runSuite("style-resolution.json");
if (total > 0) {
  console.error(`${total} failures (stub returns input — wire your viewer)`);
  process.exit(1);
}
console.log("harness stub: all cases matched stub (replace stubEvaluate)");