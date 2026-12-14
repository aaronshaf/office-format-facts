import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

type Case = { id: string; input: Record<string, unknown>; expected: unknown };
type Suite = { suite: string; cases: Case[] };

const SUITE_FILES = [
  "units.json",
  "opc.json",
  "style-resolution.json",
  "tables.json",
  "fields.json",
  "numbering.json",
] as const;

const ON: Record<string, boolean> = {
  true: true,
  "1": true,
  on: true,
  false: false,
  "0": false,
  off: false,
};

const here = dirname(fileURLToPath(import.meta.url));
const conformanceDir = join(here, "../../../conformance");

function validPart(name: string): boolean {
  if (!name.startsWith("/")) return false;
  if (name.length > 1 && name.endsWith("/")) return false;
  if (name.includes("//")) return false;
  const segs = name.replace(/^\//, "").split("/");
  return segs.every((s) => s && s !== "." && s !== "..");
}

function referenceEvaluate(suite: string, input: Record<string, unknown>): unknown {
  switch (suite) {
    case "units": {
      if ("halfPoints" in input) return { points: (input.halfPoints as number) / 2 };
      if ("token" in input) return { bool: ON[String(input.token)] };
      if ("twips" in input) return { points: (input.twips as number) / 20 };
      break;
    }
    case "opc": {
      if ("partName" in input) return { valid: validPart(String(input.partName)) };
      if ("ids" in input) {
        const ids = input.ids as string[];
        return { uniqueIds: ids.length === new Set(ids).size };
      }
      break;
    }
    case "style-resolution": {
      if ("directBold" in input) return { bold: Boolean(input.directBold) };
      const para = Boolean(input.paraBold);
      const chr = Boolean(input.charBold);
      return { bold: para !== chr };
    }
    case "tables": {
      if ("gridSpan" in input) return { cols: Math.max(Number(input.gridSpan), 1) };
      if ("spans" in input) {
        const spans = input.spans as number[];
        return { slots: spans.reduce((a, s) => a + Math.max(s, 1), 0) };
      }
      if ("vMerge" in input) return { visible: input.vMerge !== "continue" };
      break;
    }
    case "fields": {
      if ("result" in input) return { text: String(input.result) };
      if ("pieces" in input) {
        let mode = false;
        let out = "";
        for (const piece of input.pieces as string[]) {
          if (piece === "begin") mode = false;
          else if (piece === "separate") mode = true;
          else if (piece === "end") break;
          else if (piece.startsWith("result:") && mode) out += piece.slice("result:".length);
        }
        return { text: out };
      }
      break;
    }
    case "numbering": {
      if ("baseStart" in input) {
        const base = Number(input.baseStart);
        const override = input.overrideStart;
        return { display: override !== undefined ? Number(override) : base };
      }
      if ("levelAttr" in input) return { ilvl: Number(input.levelAttr) - 1 };
      if ("counter" in input) {
        const n = Number(input.counter);
        return { value: n, next: n + 1 };
      }
      break;
    }
  }
  throw new Error(`unhandled ${suite} input ${JSON.stringify(input)}`);
}

function runSuite(file: string): number {
  const data = JSON.parse(readFileSync(join(conformanceDir, file), "utf8")) as Suite;
  let fails = 0;
  for (const c of data.cases) {
    const got = referenceEvaluate(data.suite, c.input);
    if (JSON.stringify(got) !== JSON.stringify(c.expected)) {
      console.error(`FAIL ${c.id}`);
      fails++;
    }
  }
  return fails;
}

const total = SUITE_FILES.reduce((n, f) => n + runSuite(f), 0);
if (total > 0) {
  console.error(`${total} conformance failures`);
  process.exit(1);
}
console.log("harness: all reference conformance cases passed");