import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import {
  SUITE_FILES,
  conformanceDir,
  deepEqual,
  referenceOracle,
  runAllSuites,
  type ViewerOracle,
} from "./run.js";

test("deepEqual handles key order and numeric tolerance", () => {
  assert.equal(deepEqual({ a: 1, b: { x: 12, y: "ok" } }, { b: { y: "ok", x: 12.0 }, a: 1.0 }), true);
  assert.equal(deepEqual({ points: 10.5 }, { points: 10.50000000001 }), true);
  assert.equal(deepEqual({ a: 1 }, { a: 1, b: 2 }), false);
  assert.equal(deepEqual(null, {}), false);
  assert.equal(deepEqual([1, 2], [2, 1]), false);
});

test("SUITE_FILES covers every JSON file in conformance/", () => {
  const disk = readdirSync(conformanceDir).filter((f) => f.endsWith(".json")).sort();
  assert.deepEqual([...SUITE_FILES].sort(), disk);
});

test("custom ViewerOracle contract works as a drop-in swap", () => {
  const custom: ViewerOracle = {
    evaluate(_suite, input) {
      return { bold: Boolean(input.directBold) };
    },
  };
  assert.deepEqual(custom.evaluate("style-resolution", { directBold: true }), { bold: true });
});

test("referenceOracle handles key edge cases across suites", () => {
  assert.deepEqual(referenceOracle.evaluate("units", { token: "maybe" }), { bool: null });
  assert.deepEqual(
    referenceOracle.evaluate("style-resolution", {
      styles: [
        { id: "A", basedOn: "B", bold: true },
        { id: "B", basedOn: "A", bold: true },
      ],
      targetStyle: "A",
    }),
    { bold: false }
  );
  assert.deepEqual(
    referenceOracle.evaluate("paragraph-layout", { left: 720, firstLine: 400, hanging: 360 }),
    { firstLineX: 360 }
  );
  assert.deepEqual(
    referenceOracle.evaluate("links-notes", { relTarget: "https://example.org", anchor: "S1" }),
    { href: "https://example.org#S1" }
  );
  assert.deepEqual(
    referenceOracle.evaluate("drawings", { total: 1000, leftPct1000: 70000, rightPct1000: 40000 }),
    { extent: 0 }
  );
  assert.deepEqual(
    referenceOracle.evaluate("decorations-borders", { highlight: "yellow", shdFill: "cccccc" }),
    { bg: "#FFFF00" }
  );
  assert.deepEqual(
    referenceOracle.evaluate("revisions-comments", {
      mode: "original",
      pieces: [
        { kind: "plain", text: "Keep " },
        { kind: "del", text: "old " },
        { kind: "ins", text: "new" },
      ],
    }),
    { text: "Keep old " }
  );
  assert.deepEqual(
    referenceOracle.evaluate("tabs-breaks", { inherited: [720], cleared: [720], custom: [1800], defaultStep: 720, currentX: 500 }),
    { nextX: 1800 }
  );
  assert.deepEqual(referenceOracle.evaluate("fonts-scripts", { codePoint: 20013 }), { slot: "eastAsia" });
  assert.deepEqual(referenceOracle.evaluate("columns-bidi-sdt", { wmlOutlineLvl: 9 }), { odfLevel: null });
  assert.deepEqual(referenceOracle.evaluate("spreadsheet-cells", { colName: "XFD" }), { colIndex: 16384 });
  assert.deepEqual(referenceOracle.evaluate("presentation-slides", { hundredthPt: 2400 }), { points: 24 });
  assert.deepEqual(referenceOracle.evaluate("tables-advanced", { headerFlags: [true, false, true] }), {
    repeatCount: 1,
  });
  assert.deepEqual(referenceOracle.evaluate("settings-metadata", { defaultTabStop: 0 }), { twips: 720 });
  assert.deepEqual(referenceOracle.evaluate("spreadsheet-formats", { isAbs: false, coord: 2, delta: 1 }), { coord: 3 });
  assert.deepEqual(referenceOracle.evaluate("drawing-transforms", { rot: -5400000 }), { angle: 16200000 });
  assert.deepEqual(referenceOracle.evaluate("charts", { cw12Deg: 180 }), { ccw3Angle: 270 });
  assert.deepEqual(referenceOracle.evaluate("math-equations", { expr: ")(" }), { balanced: false });
  assert.deepEqual(referenceOracle.evaluate("security-packaging", { zipPath: "../x" }), { safe: false });
  assert.deepEqual(referenceOracle.evaluate("theme-colors", { channel: 100, tint100k: 50000 }), { channel: 177 });
});

test("runAllSuites passes all conformance suites", () => {
  assert.equal(runAllSuites(), 0);
});
