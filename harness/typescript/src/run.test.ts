import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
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
  assert.deepEqual(
    referenceOracle.evaluate("opc", {
      contentTypes: { defaults: [["xml", "application/xml"]], overrides: [["/Word/Document.xml", "main/xml"]] },
      part: "/word/document.xml",
    }),
    { contentType: "main/xml" }
  );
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
  assert.deepEqual(
    referenceOracle.evaluate("markup-compat", {
      supported: ["wps"],
      choices: [
        { reqs: ["ext"], body: "no" },
        { reqs: ["wps"], body: "yes" },
      ],
      fallback: "fb",
    }),
    { branch: "yes" }
  );
  assert.deepEqual(
    referenceOracle.evaluate("spreadsheet-tables-filters", {
      fitToPage: true,
      rawScale: 100,
      fitScalePct: 5,
    }),
    { scale: 10 }
  );
  assert.deepEqual(referenceOracle.evaluate("formula-semantics", { token: "#VALUE!" }), { canonical: true });
  assert.deepEqual(referenceOracle.evaluate("presentation-transitions", { cx: 12192000, cy: 6858000 }), { aspect: "16:9" });
  assert.deepEqual(referenceOracle.evaluate("spreadsheet-validation", { sheetProtected: true, cellLockedAttr: null }), {
    locked: true,
  });
  assert.deepEqual(referenceOracle.evaluate("presentation-text-layout", { showAttr: false }), { hidden: true });
  assert.deepEqual(referenceOracle.evaluate("spreadsheet-pivottables", { cacheFields: ["Region", "Amount"], fldIdx: -2 }), {
    field: "Values",
  });
  assert.deepEqual(referenceOracle.evaluate("form-controls", { checkedAttr: null, defaultAttr: true }), {
    checked: true,
  });
  assert.deepEqual(referenceOracle.evaluate("spreadsheet-views-outlines", { zoomScale: null }), {
    zoom: 100,
  });
  assert.deepEqual(
    referenceOracle.evaluate("presentation-comments-shows", {
      authors: [{ id: 10, name: "Ada" }],
      authorId: 10,
    }),
    { author: "Ada" }
  );
  assert.deepEqual(referenceOracle.evaluate("spreadsheet-page-setup", { headerRaw: "CenterOnly" }), {
    left: "",
    center: "CenterOnly",
    right: "",
  });
  assert.deepEqual(referenceOracle.evaluate("connectors-lines", { lineWidthEmu: null }), {
    widthEmu: 9525,
  });
});

test("runAllSuites passes all conformance suites", () => {
  assert.equal(runAllSuites(), 0);
});

test("dist bundle sources_sha256 and embedded conformance match", () => {
  const root = resolve(conformanceDir, "..");
  const bundle = JSON.parse(readFileSync(join(root, "dist", "office-format-facts.bundle.json"), "utf8")) as {
    bundle_version: number;
    sources_sha256: string;
    counts: { conformance_cases: number };
    conformance: Record<string, { suite: string; cases: Array<{ id: string; input: Record<string, unknown>; expected: unknown }> }>;
  };
  assert.equal(bundle.bundle_version, 1);

  const pairs: Array<[string, string]> = [];
  for (const [dir, skip] of [
    ["facts", "facts.schema.json"],
    ["mappings", "mappings.schema.json"],
    ["conformance", ""],
  ] as const) {
    for (const f of readdirSync(join(root, dir))) {
      if (!f.endsWith(".json") || f === skip) continue;
      pairs.push([`${dir}/${f}`, join(root, dir, f)]);
    }
  }
  pairs.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const hash = createHash("sha256");
  for (const [rel, abs] of pairs) {
    hash.update(`${rel}\0`);
    hash.update(readFileSync(abs));
    hash.update("\n");
  }
  assert.equal(bundle.sources_sha256, hash.digest("hex"));

  let checked = 0;
  for (const suite of Object.values(bundle.conformance)) {
    for (const c of suite.cases) {
      assert.equal(deepEqual(referenceOracle.evaluate(suite.suite, c.input), c.expected), true, c.id);
      checked += 1;
    }
  }
  assert.equal(checked, bundle.counts.conformance_cases);
});

test("deterministic PRNG property sweeps preserve formal invariants", () => {
  let state = 0x9e3779b9;
  const nextU32 = (): number => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };
  for (let i = 0; i < 500; i++) {
    const r = nextU32();
    const base = (r & 1) === 1;
    const toggle = ((r >>> 1) & 1) === 1;
    const once = (referenceOracle.evaluate("style-resolution", { paraBold: base, charBold: toggle }) as { bold: boolean }).bold;
    const twice = (referenceOracle.evaluate("style-resolution", { paraBold: once, charBold: toggle }) as { bold: boolean }).bold;
    assert.equal(twice, base);

    const rot = (r % 80_000_000) - 40_000_000;
    const angle = (referenceOracle.evaluate("drawing-transforms", { rot }) as { angle: number }).angle;
    assert.ok(angle >= 0 && angle < 21_600_000);

    const deg = r % 360;
    const ccw = (referenceOracle.evaluate("charts", { cw12Deg: deg }) as { ccw3Angle: number }).ccw3Angle;
    const back = (referenceOracle.evaluate("charts", { cw12Deg: ccw }) as { ccw3Angle: number }).ccw3Angle;
    assert.equal(back, deg);

    const channel = (r >>> 8) % 300;
    const amt = (r >>> 16) % 150_000;
    const tOut = (referenceOracle.evaluate("theme-colors", { channel, tint100k: amt }) as { channel: number }).channel;
    const sOut = (referenceOracle.evaluate("theme-colors", { channel, shade100k: amt }) as { channel: number }).channel;
    assert.ok(tOut >= 0 && tOut <= 255);
    assert.ok(sOut >= 0 && sOut <= 255);
    if (channel <= 255) {
      assert.deepEqual(referenceOracle.evaluate("theme-colors", { channel, tint100k: 0 }), { channel });
      assert.deepEqual(referenceOracle.evaluate("theme-colors", { channel, shade100k: 100000 }), { channel });
    }

    const coord = r % 500;
    const delta = (r >>> 10) % 200;
    const fwd = (referenceOracle.evaluate("spreadsheet-formats", { isAbs: false, coord, delta }) as { coord: number }).coord;
    const rev = (referenceOracle.evaluate("spreadsheet-formats", { isAbs: false, coord: fwd, delta: -delta }) as { coord: number }).coord;
    assert.equal(rev, coord);

    assert.deepEqual(referenceOracle.evaluate("security-packaging", { zipPath: `a${r % 17}/../x.xml` }), { safe: false });

    const frIdx = (
      referenceOracle.evaluate("markup-compat", {
        frameSupported: ["draw:object"],
        children: [(r & 4) === 0 ? "draw:text-box" : "draw:object", "draw:object", "draw:image"],
      }) as { index: number | null }
    ).index;
    assert.ok(frIdx !== null && frIdx >= 0 && frIdx < 3);

    const scVal = (
      referenceOracle.evaluate("spreadsheet-tables-filters", {
        fitToPage: (r & 8) !== 0,
        rawScale: (r >>> 10) % 600,
        fitScalePct: (r >>> 20) % 600,
      }) as { scale: number }
    ).scale;
    assert.ok(scVal >= 10 && scVal <= 400);

    const tag = `t${r % 19}`;
    assert.deepEqual(
      referenceOracle.evaluate("spreadsheet-tables-filters", {
        cfRules: [
          { priority: 1, stopIfTrue: true, styleTag: tag, matched: true },
          { priority: 2, stopIfTrue: false, styleTag: "tail", matched: true },
        ],
      }),
      { applied: [tag] }
    );

    const pOk = `/word/part${r % 97}.xml`;
    assert.deepEqual(referenceOracle.evaluate("opc", { partName: pOk }), { valid: true });
    assert.deepEqual(
      referenceOracle.evaluate("opc", {
        contentTypes: { defaults: [["xml", "application/xml"]], overrides: [[pOk.toUpperCase(), "override/type"]] },
        part: pOk,
      }),
      { contentType: "override/type" }
    );

    const dSerial = r % 50_000;
    const o1904 = (referenceOracle.evaluate("formula-semantics", { date1904: true, serial: dSerial }) as { offsetDays: number }).offsetDays;
    const o1900 = (referenceOracle.evaluate("formula-semantics", { date1904: false, serial: dSerial + 1462 }) as { offsetDays: number }).offsetDays;
    assert.equal(o1904, o1900);
    assert.deepEqual(
      referenceOracle.evaluate("formula-semantics", { leftError: "#DIV/0!", rightError: "#N/A" }),
      { error: "#DIV/0!" }
    );

    const cnt = 2 + (r % 10);
    const cur = r % cnt;
    if (cur + 1 < cnt) {
      const dst = (
        referenceOracle.evaluate("presentation-transitions", {
          slideCount: cnt,
          currentIdx: cur,
          action: "next",
        }) as { targetIdx: number | null }
      ).targetIdx;
      assert.ok(dst !== null && dst < cnt);
    }
    const revealedCount = (
      referenceOracle.evaluate("presentation-transitions", {
        clicks: r % 4,
        steps: ["withPrev", "onClick", "afterPrev", "onClick"],
      }) as { revealed: number }
    ).revealed;
    assert.ok(revealedCount >= 0 && revealedCount <= 4);

    const v = r % 100;
    const lo = (r >>> 8) % 50;
    const hi = lo + ((r >>> 16) % 40);
    const bet = (referenceOracle.evaluate("spreadsheet-validation", { op: "between", val: v, lo, hi }) as { valid: boolean }).valid;
    const nbet = (referenceOracle.evaluate("spreadsheet-validation", { op: "notBetween", val: v, lo, hi }) as { valid: boolean }).valid;
    assert.equal(nbet, !bet);
    assert.deepEqual(referenceOracle.evaluate("spreadsheet-validation", { authors: ["A", "B"], authorId: 2 + (r % 5) }), {
      author: null,
    });

    const fs = (referenceOracle.evaluate("presentation-text-layout", { rawFontScale: r % 200_000 }) as { fontScale: number })
      .fontScale;
    assert.ok(fs >= 1000 && fs <= 100_000);
    assert.deepEqual(referenceOracle.evaluate("presentation-text-layout", { rawFontScale: fs }), { fontScale: fs });
    const ol = (referenceOracle.evaluate("presentation-text-layout", { outlineLevel: r % 20 }) as { level: number }).level;
    assert.ok(ol >= 0 && ol < 9);
    assert.deepEqual(
      referenceOracle.evaluate("presentation-text-layout", {
        buNone: true,
        buChar: "*",
        buAutoNum: null,
        inherited: "char",
      }),
      { kind: "none" }
    );

    const axes = ["axisRow", "axisCol", "axisPage", "axisValues"];
    const ax = axes[r % axes.length];
    const ori = (referenceOracle.evaluate("spreadsheet-pivottables", { ooxmlAxis: ax }) as { odfOrientation: string })
      .odfOrientation;
    assert.deepEqual(referenceOracle.evaluate("spreadsheet-pivottables", { odfOrientation: ori }), { ooxmlAxis: ax });
    assert.deepEqual(referenceOracle.evaluate("spreadsheet-pivottables", { cacheFields: ["A", "B"], fldIdx: -2 }), {
      field: "Values",
    });
    assert.deepEqual(referenceOracle.evaluate("spreadsheet-pivottables", { cacheFields: ["A", "B"], fldIdx: 2 + (r % 5) }), {
      field: null,
    });

    const cb = (r & 1) === 1;
    assert.deepEqual(referenceOracle.evaluate("form-controls", { checkedAttr: cb, defaultAttr: !cb }), { checked: cb });
    const st = (
      referenceOracle.evaluate("form-controls", {
        tristate: false,
        currentState: "unknown",
        defaultState: "unknown",
      }) as { state: string }
    ).state;
    assert.notEqual(st, "unknown");
    assert.deepEqual(
      referenceOracle.evaluate("form-controls", { entries: ["X", "Y"], resultIdx: 2 + (r % 5), defaultIdx: 0 }),
      { selected: null }
    );
    const maxLen = 1 + (r % 6);
    const truncated = (
      referenceOracle.evaluate("form-controls", { textValue: "abcdefghij", maxLength: maxLen }) as { text: string }
    ).text;
    assert.ok(truncated.length <= maxLen);

    const rawZ = r % 800;
    const clampedZ = (referenceOracle.evaluate("spreadsheet-views-outlines", { zoomScale: rawZ }) as { zoom: number }).zoom;
    assert.ok(clampedZ >= 10 && clampedZ <= 400);
    const grpDepth = r % 20;
    const lvlCap = (
      referenceOracle.evaluate("spreadsheet-views-outlines", { odfGroupDepth: grpDepth }) as { outlineLevel: number }
    ).outlineLevel;
    assert.ok(lvlCap <= 7);
    assert.deepEqual(referenceOracle.evaluate("spreadsheet-views-outlines", { outlineLevel: lvlCap }), { valid: true });
    const reqHt = 10 + (r % 40);
    assert.deepEqual(
      referenceOracle.evaluate("spreadsheet-views-outlines", {
        customHeight: false,
        ht: reqHt,
        defaultRowHeight: 15,
      }),
      { heightPt: 15 }
    );

    const missId = 100 + (r % 50);
    assert.deepEqual(
      referenceOracle.evaluate("presentation-comments-shows", {
        authors: [
          { id: 5, name: "Ada" },
          { id: 9, name: "Lin" },
        ],
        authorId: missId,
      }),
      { author: null }
    );
    const showRefs = ["s3", "missing", "s1"];
    const deck = ["s1", "s2", "s3"];
    const filtered = (
      referenceOracle.evaluate("presentation-comments-shows", { deck, showRefs }) as { slides: string[] }
    ).slides;
    assert.ok(filtered.length <= showRefs.length);
    for (const s of filtered) assert.ok(deck.includes(s));
    assert.deepEqual(
      referenceOracle.evaluate("presentation-comments-shows", { loopAttr: (r & 1) === 1, mode: "kiosk" }),
      { loop: true }
    );
    const totalSlides = 1 + (r % 12);
    const startSlide = 1 + ((r >>> 3) % 10);
    const endSlide = 1 + ((r >>> 6) % 15);
    const rangeSlides = (
      referenceOracle.evaluate("presentation-comments-shows", {
        totalSlides,
        start: startSlide,
        end: endSlide,
      }) as {
        slides: number[];
      }
    ).slides;
    assert.ok(rangeSlides.length <= totalSlides);
    for (const n of rangeSlides) assert.ok(n >= 1 && n <= totalSlides);

    const brRow = 1 + (r % 200);
    const odfBr = (
      referenceOracle.evaluate("spreadsheet-page-setup", { ooxmlBreakAfter: brRow }) as { odfBreakBefore: number }
    ).odfBreakBefore;
    assert.equal(odfBr, brRow + 1);
    assert.deepEqual(referenceOracle.evaluate("spreadsheet-page-setup", { odfBreakBefore: odfBr }), {
      ooxmlBreakAfter: brRow,
    });
    const po = (r & 1) === 0 ? "downThenOver" : "overThenDown";
    const odfPo = (
      referenceOracle.evaluate("spreadsheet-page-setup", { ooxmlPageOrder: po }) as { odfPageOrder: string }
    ).odfPageOrder;
    assert.deepEqual(referenceOracle.evaluate("spreadsheet-page-setup", { odfPageOrder: odfPo }), {
      ooxmlPageOrder: po,
    });
    assert.deepEqual(
      referenceOracle.evaluate("spreadsheet-page-setup", {
        useFirstPageNumber: false,
        firstPageNumber: 1 + (r % 99),
      }),
      { firstPage: null }
    );
    assert.deepEqual(
      referenceOracle.evaluate("spreadsheet-page-setup", { headerRaw: `&LL${r}&CC${r}&RR${r}` }),
      { left: `L${r}`, center: `C${r}`, right: `R${r}` }
    );

    const rawW = (r * 100000) % 25000000;
    const clampedW = (
      referenceOracle.evaluate("connectors-lines", { lineWidthEmu: rawW }) as { widthEmu: number }
    ).widthEmu;
    assert.ok(clampedW <= 20116800);
    const caps = ["flat", "rnd", "sq"];
    const cIn = caps[r % caps.length];
    const svgCap = (
      referenceOracle.evaluate("connectors-lines", { ooxmlCap: cIn }) as { svgCap: string }
    ).svgCap;
    assert.deepEqual(referenceOracle.evaluate("connectors-lines", { svgCap }), { ooxmlCap: cIn });
    const routes = ["straightConnector1", "bentConnector3", "curvedConnector3", "line"];
    const rtIn = routes[r % routes.length];
    const odfRt = (
      referenceOracle.evaluate("connectors-lines", { ooxmlConnector: rtIn }) as { odfType: string }
    ).odfType;
    assert.deepEqual(referenceOracle.evaluate("connectors-lines", { odfType: odfRt }), { ooxmlConnector: rtIn });
    assert.deepEqual(
      referenceOracle.evaluate("connectors-lines", { shapeIds: [2, 3], startId: 2, endId: 100 + (r % 50) }),
      { valid: false }
    );
  }
});
