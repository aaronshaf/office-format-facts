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

export interface ViewerOracle {
  evaluate(suite: string, input: Record<string, unknown>): unknown;
}

function parseOnoff(tok: string): boolean | null {
  switch (tok) {
    case "true":
    case "1":
    case "on":
      return true;
    case "false":
    case "0":
    case "off":
      return false;
    default:
      return null;
  }
}

function validPart(name: string): boolean {
  if (!name.startsWith("/")) return false;
  if (name.length > 1 && name.endsWith("/")) return false;
  if (name.includes("//")) return false;
  const segs = name.replace(/^\//, "").split("/");
  return segs.every((s) => s && s !== "." && s !== "..");
}

function partNamesEquivalent(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

function numClose(a: unknown, b: unknown): boolean {
  if (typeof a === "number" && typeof b === "number") {
    return Math.abs(a - b) < 1e-9;
  }
  return false;
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null) return a === b;
  if (typeof a === "number" && typeof b === "number") return numClose(a, b);
  if (typeof a !== typeof b) {
    if (typeof a === "number" && typeof b === "number") return numClose(a, b);
    return false;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
  }
  if (typeof a === "object" && typeof b === "object" && a && b) {
    const ak = Object.keys(a as object).sort();
    const bk = Object.keys(b as object).sort();
    if (ak.length !== bk.length || ak.some((k, i) => k !== bk[i])) return false;
    return ak.every((k) =>
      deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])
    );
  }
  return false;
}

function resolveChain(input: Record<string, unknown>): { bold: boolean } {
  const styles = input.styles as Array<Record<string, unknown>>;
  const fuel = styles.length + 1; // one per style plus a missing terminal ancestor
  const table = new Map<string, { basedOn?: string; bold?: boolean }>();
  for (const s of styles) {
    table.set(String(s.id), {
      basedOn: s.basedOn !== undefined ? String(s.basedOn) : undefined,
      bold: s.bold !== undefined ? Boolean(s.bold) : undefined,
    });
  }
  const target = String(input.targetStyle);

  const go = (sid: string, rem: number, vis: string[]): boolean | null => {
    if (vis.includes(sid)) return null;
    if (rem <= 0) return null;
    const node = table.get(sid);
    if (!node) return false;
    let parent: boolean | null = false;
    if (node.basedOn) {
      const p = go(node.basedOn, rem - 1, [...vis, sid]);
      if (p === null) return null;
      parent = p;
    }
    if (node.bold !== undefined) return node.bold;
    return parent;
  };

  const bold = go(target, fuel, []);
  return { bold: bold === null ? false : Boolean(bold) };
}

function complexDisplay(pieces: string[]): string {
  const stack: boolean[] = [];
  let out = "";
  for (const piece of pieces) {
    if (piece === "begin") stack.unshift(false);
    else if (piece === "separate") {
      if (stack.length) stack[0] = true;
    } else if (piece === "end") {
      if (stack.length) stack.shift();
    } else if (piece.startsWith("result:")) {
      const text = piece.slice("result:".length);
      if (stack.length && stack.every(Boolean)) out += text;
    }
  }
  return out;
}

function referenceEvaluate(suite: string, input: Record<string, unknown>): unknown {
  switch (suite) {
    case "units": {
      if ("halfPoints" in input) return { points: (input.halfPoints as number) / 2 };
      if ("token" in input) return { bool: parseOnoff(String(input.token)) };
      if ("twips" in input) return { points: (input.twips as number) / 20 };
      break;
    }
    case "opc": {
      if ("partName" in input) return { valid: validPart(String(input.partName)) };
      if ("partA" in input && "partB" in input) {
        return { equivalent: partNamesEquivalent(String(input.partA), String(input.partB)) };
      }
      if ("ids" in input) {
        const ids = input.ids as string[];
        return { uniqueIds: ids.length === new Set(ids).size };
      }
      break;
    }
    case "style-resolution": {
      if ("styles" in input) return resolveChain(input);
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
      if ("vMerge" in input) {
        const vm = input.vMerge;
        return { visible: vm !== null && vm !== "continue" };
      }
      break;
    }
    case "fields": {
      if ("result" in input) return { text: String(input.result) };
      if ("pieces" in input) return { text: complexDisplay(input.pieces as string[]) };
      break;
    }
    case "numbering": {
      if ("baseStart" in input) {
        const base = Number(input.baseStart);
        const override = input.overrideStart;
        return {
          display: override !== undefined && override !== null ? Number(override) : base,
        };
      }
      if ("levelAttr" in input) return { ilvl: Math.max(Number(input.levelAttr) - 1, 0) };
      if ("counter" in input) {
        const n = Number(input.counter);
        return { value: n, next: n + 1 };
      }
      break;
    }
  }
  throw new Error(`unhandled ${suite} input ${JSON.stringify(input)}`);
}

export const referenceOracle: ViewerOracle = {
  evaluate: referenceEvaluate,
};

const here = dirname(fileURLToPath(import.meta.url));
const conformanceDir = join(here, "../../../conformance");

function runSuite(file: string): number {
  const data = JSON.parse(readFileSync(join(conformanceDir, file), "utf8")) as Suite;
  let fails = 0;
  for (const c of data.cases) {
    const got = referenceOracle.evaluate(data.suite, c.input);
    if (!deepEqual(got, c.expected)) {
      console.error(`FAIL ${c.id}: expected ${JSON.stringify(c.expected)} got ${JSON.stringify(got)}`);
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