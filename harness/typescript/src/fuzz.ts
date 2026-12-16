/**
 * Deterministic property-based fuzzing against the TypeScript reference oracle.
 *
 * Zero dependencies: a seeded xorshift32 PRNG drives every generator, so a given
 * FUZZ_SEED / FUZZ_ITERS always produces the same cases.
 *
 *   npm --prefix harness/typescript run fuzz
 *   node harness/typescript/dist/fuzz.js --emit-differential 2000 > cases.jsonl
 *
 * Environment:
 *   FUZZ_ITERS  iterations per property (default 10000)
 *   FUZZ_SEED   PRNG seed, decimal or 0x-hex (default 0x5eed1234)
 */
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { referenceOracle } from "./run.js";

type Out = Record<string, unknown>;
type Property = { name: string; check: (rng: Xorshift32, i: number) => string | null };
type DifferentialCase = { suite: string; input: Record<string, unknown>; expected: unknown };

const DEFAULT_ITERS = 10_000;
const DEFAULT_SEED = 0x5eed1234;
const MAX_REPORTED_FAILURES = 10;
const MAX_COLUMN = 16384;

export class Xorshift32 {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0 || 0x9e3779b9;
  }

  next(): number {
    let x = this.state;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.state = x >>> 0;
    return this.state;
  }

  /** Uniform integer in [lo, hi], inclusive. */
  int(lo: number, hi: number): number {
    return lo + (this.next() % (hi - lo + 1));
  }

  pick<T>(xs: readonly T[]): T {
    return xs[this.int(0, xs.length - 1)];
  }

  chance(p: number): boolean {
    return this.next() / 0x1_0000_0000 < p;
  }
}

function ev(suite: string, input: Out): Out {
  return referenceOracle.evaluate(suite, input) as Out;
}

function hexChars(rng: Xorshift32, n: number): string {
  let s = "";
  for (let i = 0; i < n; i++) {
    const c = "0123456789abcdef"[rng.int(0, 15)];
    s += rng.chance(0.5) ? c.toUpperCase() : c;
  }
  return s;
}

function randomGuid(rng: Xorshift32): string {
  return `${hexChars(rng, 8)}-${hexChars(rng, 4)}-${hexChars(rng, 4)}-${hexChars(rng, 4)}-${hexChars(rng, 12)}`;
}

function randomColName(rng: Xorshift32): string {
  const len = rng.int(1, 4);
  let s = "";
  for (let i = 0; i < len; i++) s += String.fromCharCode(65 + rng.int(0, 25));
  return s;
}

/** Builds a PAdES ByteRange case and whether it should be a valid full-revision range. */
function byteRangeCase(rng: Xorshift32): { input: Out; expectValid: boolean } {
  const len0 = rng.int(1, 400);
  const off1 = len0 + rng.int(1, 400);
  const len1 = rng.int(1, 400);
  const input: Out = { fn: "fullRevisionByteRange", off0: 0, len0, off1, len1, revEnd: off1 + len1 };
  switch (rng.int(0, 4)) {
    case 0:
      return { input, expectValid: true };
    case 1: // first range must start at 0
      return { input: { ...input, off0: rng.int(1, 50) }, expectValid: false };
    case 2: // revision must end exactly where the second range ends
      return { input: { ...input, revEnd: off1 + len1 + rng.int(1, 50) }, expectValid: false };
    case 3: // no gap for the signature
      return { input: { ...input, off1: len0, revEnd: len0 + len1 }, expectValid: false };
    default: // empty first range
      return { input: { ...input, len0: 0 }, expectValid: false };
  }
}

function afSimpleCase(rng: Xorshift32): { op: string; vals: number[] } {
  const n = rng.int(1, 12);
  const vals = Array.from({ length: n }, () => rng.int(0, 100_000));
  return { op: rng.pick(["SUM", "MIN", "MAX", "AVG"]), vals };
}

function geomIfCase(rng: Xorshift32): { cond: number; a: number; b: number } {
  return { cond: rng.int(-5, 5), a: rng.int(-1000, 1000), b: rng.int(-1000, 1000) };
}

const PROPERTIES: Property[] = [
  {
    name: "units: twips/halfPoints round-trip and monotonicity",
    check: (rng) => {
      const twips = rng.int(0, 2_000_000);
      const pts = Number(ev("units", { twips }).points);
      const ptsBigger = Number(ev("units", { twips: twips + rng.int(0, 5000) }).points);
      if (Math.abs(pts * 20 - twips) > 1e-9) return `twips=${twips}: points*20 != twips (points=${pts})`;
      if (ptsBigger < pts) return `twips monotonicity violated at ${twips} -> ${pts}`;

      const hp = rng.int(0, 2_000_000);
      const hpPts = Number(ev("units", { halfPoints: hp }).points);
      const hpBigger = Number(ev("units", { halfPoints: hp + rng.int(0, 5000) }).points);
      if (Math.abs(hpPts * 2 - hp) > 1e-9) return `halfPoints=${hp}: points*2 != halfPoints (points=${hpPts})`;
      if (hpBigger < hpPts) return `halfPoints monotonicity violated at ${hp} -> ${hpPts}`;
      return null;
    },
  },
  {
    name: "spreadsheet: column index <-> name bijection (1..16384, then random)",
    check: (rng, i) => {
      const idx = i < MAX_COLUMN ? i + 1 : rng.int(1, MAX_COLUMN);
      const name = ev("spreadsheet-cells", { colIndex: idx }).colName;
      if (typeof name !== "string" || !/^[A-Z]+$/.test(name)) return `colIndex=${idx} produced ${JSON.stringify(name)}`;
      const back = ev("spreadsheet-cells", { colName: name }).colIndex;
      if (back !== idx) return `colIndex=${idx} -> ${name} -> ${JSON.stringify(back)}`;
      return null;
    },
  },
  {
    name: "spreadsheet: column name -> index -> name round-trip",
    check: (rng) => {
      const name = randomColName(rng);
      const idx = ev("spreadsheet-cells", { colName: name }).colIndex;
      if (typeof idx !== "number" || idx < 1) return `colName=${name} produced index ${JSON.stringify(idx)}`;
      const back = ev("spreadsheet-cells", { colIndex: idx }).colName;
      if (back !== name) return `colName=${name} -> ${idx} -> ${JSON.stringify(back)}`;
      return null;
    },
  },
  {
    name: "color: OOXML hex normalization is idempotent and case-insensitive",
    check: (rng) => {
      const raw = rng.chance(0.85) ? hexChars(rng, 6) : rng.pick(["auto", "AUTO", "12345", "1234567", "GGGGGG", "", "#ABCDEF"]);
      const css = ev("decorations-borders", { ooxmlColor: raw }).css;
      const cssLower = ev("decorations-borders", { ooxmlColor: raw.toLowerCase() }).css;
      const cssUpper = ev("decorations-borders", { ooxmlColor: raw.toUpperCase() }).css;
      if (cssLower !== cssUpper) return `case-insensitivity violated for ${JSON.stringify(raw)}`;
      if (css === null) return null;
      if (css !== `#${raw.toUpperCase()}`) return `normalize(${raw}) = ${css}`;
      const again = ev("decorations-borders", { ooxmlColor: String(css).slice(1) }).css;
      if (again !== css) return `not idempotent: ${css} -> ${JSON.stringify(again)}`;
      return null;
    },
  },
  {
    name: "pdf: PAdES ByteRange full-revision coverage matches its constructive definition",
    check: (rng) => {
      const { input, expectValid } = byteRangeCase(rng);
      const got = ev("odf-pdf-deep", input).valid;
      if (got !== expectValid) return `${JSON.stringify(input)} expected valid=${expectValid} got ${JSON.stringify(got)}`;
      return null;
    },
  },
  {
    name: "pdf: AFSimple_Calculate bounds (MIN <= AVG <= MAX) on non-empty non-negative lists",
    check: (rng) => {
      const { vals } = afSimpleCase(rng);
      const calc = (op: string) => Number(ev("odf-pdf-deep", { fn: "afSimpleCalc", op, vals }).value);
      const mn = calc("MIN");
      const avg = calc("AVG");
      const mx = calc("MAX");
      const sum = calc("SUM");
      const expectedSum = vals.reduce((a, b) => a + b, 0);
      if (!(mn <= avg && avg <= mx)) return `vals=${JSON.stringify(vals)}: MIN=${mn} AVG=${avg} MAX=${mx}`;
      if (sum !== expectedSum) return `vals=${JSON.stringify(vals)}: SUM=${sum} expected ${expectedSum}`;
      if (avg !== Math.floor(expectedSum / vals.length)) return `vals=${JSON.stringify(vals)}: AVG=${avg} not floor(sum/n)`;
      return null;
    },
  },
  {
    name: "odf: geometry if() depends only on the sign of cond and returns one branch",
    check: (rng) => {
      const { cond, a, b } = geomIfCase(rng);
      const got = Number(ev("odf-pdf-deep", { fn: "odfGeomIf", cond, a, b }).value);
      const expected = cond > 0 ? a : b;
      if (got !== expected) return `if(${cond}, ${a}, ${b}) = ${got}, expected ${expected}`;
      const otherPositive = rng.int(1, 1000);
      const otherNonPositive = -rng.int(0, 1000);
      const sameBranchPos = Number(ev("odf-pdf-deep", { fn: "odfGeomIf", cond: otherPositive, a, b }).value);
      const sameBranchNeg = Number(ev("odf-pdf-deep", { fn: "odfGeomIf", cond: otherNonPositive, a, b }).value);
      if (cond > 0 && sameBranchPos !== a) return `positive cond ${otherPositive} did not select a`;
      if (cond <= 0 && sameBranchNeg !== b) return `non-positive cond ${otherNonPositive} did not select b`;
      const equal = Number(ev("odf-pdf-deep", { fn: "odfGeomIf", cond, a, b: a }).value);
      if (equal !== a) return `if(${cond}, ${a}, ${a}) = ${equal}`;
      return null;
    },
  },
  {
    name: "wml: storeItemID GUID matching is symmetric, brace- and case-insensitive",
    check: (rng) => {
      const guid = randomGuid(rng);
      const variant = `${rng.chance(0.5) ? "{" : ""}${rng.chance(0.5) ? guid.toUpperCase() : guid.toLowerCase()}${rng.chance(0.5) ? "}" : ""}`;
      const forward = ev("wml-modern", { guidA: guid, guidB: variant }).match;
      const backward = ev("wml-modern", { guidA: variant, guidB: guid }).match;
      if (forward !== true || backward !== true) return `${guid} vs ${variant}: forward=${forward} backward=${backward}`;

      // Change one hex digit: GUIDs must now differ, in both directions.
      const digits = guid.replace(/-/g, "");
      const pos = rng.int(0, 31);
      const orig = digits[pos].toUpperCase();
      const replacement = rng.pick("0123456789ABCDEF".split("").filter((c) => c !== orig));
      const mutatedDigits = digits.slice(0, pos) + replacement + digits.slice(pos + 1);
      const mutated = `${mutatedDigits.slice(0, 8)}-${mutatedDigits.slice(8, 12)}-${mutatedDigits.slice(12, 16)}-${mutatedDigits.slice(16, 20)}-${mutatedDigits.slice(20)}`;
      const f = ev("wml-modern", { guidA: guid, guidB: mutated }).match;
      const b = ev("wml-modern", { guidA: mutated, guidB: guid }).match;
      if (f !== false || b !== false) return `${guid} vs mutated ${mutated} reported match (forward=${f}, backward=${b})`;
      return null;
    },
  },
];

function seedFor(name: string, base: number): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h ^ base) >>> 0;
}

function parseSeed(raw: string | undefined): number {
  if (!raw) return DEFAULT_SEED;
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new Error(`FUZZ_SEED is not a number: ${raw}`);
  return n >>> 0;
}

function parseIters(raw: string | undefined): number {
  if (!raw) return DEFAULT_ITERS;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) throw new Error(`FUZZ_ITERS must be a positive integer: ${raw}`);
  return n;
}

export function runProperties(iters: number, seed: number): { cases: number; failures: number } {
  let cases = 0;
  let failures = 0;
  for (const prop of PROPERTIES) {
    const rng = new Xorshift32(seedFor(prop.name, seed));
    const start = Date.now();
    let propFailures = 0;
    for (let i = 0; i < iters; i++) {
      const msg = prop.check(rng, i);
      cases++;
      if (msg !== null) {
        propFailures++;
        if (propFailures <= MAX_REPORTED_FAILURES) console.error(`FAIL [${prop.name}] iteration ${i}: ${msg}`);
      }
    }
    failures += propFailures;
    console.log(
      `${propFailures === 0 ? "ok  " : "FAIL"} ${prop.name}: ${iters} cases, ${propFailures} failures (${Date.now() - start} ms)`
    );
  }
  return { cases, failures };
}

/** Generators for the cross-language differential set; round-robin so every suite is covered. */
const DIFFERENTIAL_GENERATORS: ((rng: Xorshift32) => { suite: string; input: Record<string, unknown> })[] = [
  (rng) => ({ suite: "units", input: { twips: rng.int(0, 1_000_000) } }),
  (rng) => ({ suite: "units", input: { halfPoints: rng.int(0, 1_000_000) } }),
  (rng) => ({ suite: "spreadsheet-cells", input: { colIndex: rng.int(1, MAX_COLUMN) } }),
  (rng) => ({ suite: "spreadsheet-cells", input: { colName: randomColName(rng) } }),
  (rng) => ({
    suite: "decorations-borders",
    input: { ooxmlColor: rng.chance(0.85) ? hexChars(rng, 6) : rng.pick(["auto", "12345", "GGGGGG"]) },
  }),
  (rng) => ({ suite: "odf-pdf-deep", input: byteRangeCase(rng).input }),
  (rng) => ({ suite: "odf-pdf-deep", input: { fn: "afSimpleCalc", ...afSimpleCase(rng) } }),
  (rng) => ({ suite: "odf-pdf-deep", input: { fn: "odfGeomIf", ...geomIfCase(rng) } }),
  (rng) => {
    const guid = randomGuid(rng);
    return { suite: "wml-modern", input: { guidA: guid, guidB: rng.chance(0.5) ? guid : guid.toLowerCase() } };
  },
];

export function emitDifferential(count: number, seed: number): void {
  const rng = new Xorshift32(seedFor("differential", seed));
  for (let k = 0; k < count; k++) {
    const { suite, input } = DIFFERENTIAL_GENERATORS[k % DIFFERENTIAL_GENERATORS.length](rng);
    const expected = referenceOracle.evaluate(suite, input);
    const line: DifferentialCase = { suite, input, expected };
    console.log(JSON.stringify(line));
  }
}

function main(argv: string[]): number {
  const flag = argv.indexOf("--emit-differential");
  const seed = parseSeed(process.env.FUZZ_SEED);
  if (flag !== -1) {
    const count = Number(argv[flag + 1]);
    if (!Number.isInteger(count) || count <= 0) {
      console.error("usage: fuzz.js --emit-differential <count>");
      return 2;
    }
    emitDifferential(count, seed);
    return 0;
  }
  const iters = parseIters(process.env.FUZZ_ITERS);
  const started = Date.now();
  const { cases, failures } = runProperties(iters, seed);
  console.log(
    `fuzz: ${PROPERTIES.length} properties, ${cases} cases, ${failures} failures, seed=0x${seed.toString(16)}, ${Date.now() - started} ms`
  );
  return failures > 0 ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exit(main(process.argv.slice(2)));
}
