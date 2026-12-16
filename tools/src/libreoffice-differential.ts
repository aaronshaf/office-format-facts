import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cmpAscii } from "./lib/schema.js";
import {
  extractDocxFormControls,
  extractDocxMathExprs,
  extractDocxParagraphs,
  extractOdpSlides,
  extractOdpConnectors,
  extractOdpShowInfo,
  extractOdsCharts,
  extractOdsDataPilots,
  extractOdsNamedExpressions,
  extractOdsPageSetup,
  extractOdsSheets,
  extractOdtFormControls,
  extractOdtMathExprs,
  extractOdtParagraphs,
  extractPptxSlides,
  extractPptxConnectors,
  extractPptxShowInfo,
  extractXlsxCharts,
  extractXlsxDefinedNames,
  extractXlsxPageSetup,
  extractXlsxPivotTables,
  extractXlsxSheets,
  normalizeWs,
  parseFodp,
  parseFods,
  parseFodt,
  type FodtDoc,
  type FodtSpanRun,
  type SheetData,
  type SlideData,
} from "./reference-text.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");

function which(cmd: string): string | null {
  const proc = spawnSync("which", [cmd], { timeout: 5000 });
  if (proc.status === 0) {
    const out = proc.stdout.toString("utf8").trim().split("\n")[0];
    return out || null;
  }
  return null;
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg);
}

function assertEq<T>(actual: T, expected: T, context: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${context}: expected ${b}, got ${a}`);
}

function findRun(runs: FodtSpanRun[], needle: string): FodtSpanRun {
  for (const r of runs) {
    if (normalizeWs(r.text) === needle) return r;
  }
  throw new Error(`expected run '${needle}' not found in ${JSON.stringify(runs.map((r) => r.text))}`);
}

function batchConvert<T>(
  targets: Array<[string, string, string]>,
  soffice: string,
  targetExt: string,
  parser: (p: string) => T
): Map<string, T> {
  const docs = new Map<string, T>();
  const tmp = mkdtempSync(join(tmpdir(), `off-fmt-lo-${targetExt}-`));
  try {
    const kinds = Array.from(new Set(targets.map(([, k]) => k))).sort(cmpAscii);
    for (const kind of kinds) {
      const batch = targets.filter(([, k]) => k === kind);
      if (batch.length === 0) continue;
      const outDir = join(tmp, kind);
      mkdirSync(outDir, { recursive: true });
      const proc = spawnSync(
        soffice,
        ["--headless", "--convert-to", targetExt, "--outdir", outDir, ...batch.map(([, , p]) => p)],
        { stdio: "ignore", timeout: 180_000 }
      );
      if (proc.status === 0) {
        for (const [name, , path] of batch) {
          const outPath = join(outDir, `${basename(name, extname(name))}.${targetExt}`);
          if (existsSync(outPath) && statSync(outPath).size > 0) {
            try {
              docs.set(path, parser(outPath));
            } catch {
              // per-file fallback handles any isolated parse issue
            }
          }
        }
      }
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  return docs;
}

function convertToFodt(path: string, soffice: string): FodtDoc {
  const tmp = mkdtempSync(join(tmpdir(), "off-fmt-lo-"));
  try {
    const proc = spawnSync(soffice, ["--headless", "--convert-to", "fodt", "--outdir", tmp, path], {
      stdio: "ignore",
      timeout: 120_000,
    });
    if (proc.status !== 0) throw new Error(`soffice failed on ${path}`);
    const outPath = join(tmp, `${basename(path, extname(path))}.fodt`);
    if (!existsSync(outPath) || statSync(outPath).size === 0) {
      throw new Error(`missing or empty FODT output for ${path}`);
    }
    return parseFodt(outPath);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function verifyWriterFixture(name: string, kind: string, refParas: string[], doc: FodtDoc): void {
  const stem = basename(name, extname(name));
  assertEq(doc.paragraphs, refParas, `${stem} (${kind}): paragraph text mismatch`);

  if (stem === "t01-two-plain-runs") {
    assertEq(doc.paragraphs, ["Hello, viewer."], stem);
  } else if (stem === "t02-bold-italic") {
    assertEq(doc.paragraphs, ["plain bold italic both"], stem);
    const runs = doc.styledRuns[0];
    const rPlain = findRun(runs, "plain");
    const rBold = findRun(runs, "bold");
    const rItalic = findRun(runs, "italic");
    const rBoth = findRun(runs, "both");
    assertEq([rPlain.fontWeight, rPlain.fontStyle], ["normal", "normal"], "t02 plain");
    assertEq([rBold.fontWeight, rBold.fontStyle], ["bold", "normal"], "t02 bold");
    assertEq([rItalic.fontWeight, rItalic.fontStyle], ["normal", "italic"], "t02 italic");
    assertEq([rBoth.fontWeight, rBoth.fontStyle], ["bold", "italic"], "t02 both");
  } else if (stem === "t03-onoff-values") {
    const expected: Array<[string, string]> = [
      ["b-no-val", "bold"],
      ["b-val-1", "bold"],
      ["b-val-true", "bold"],
      ["b-val-on", "bold"],
      ["b-val-0", "normal"],
      ["b-val-false", "normal"],
      ["b-val-off", "normal"],
    ];
    assertEq(doc.styledRuns.length, expected.length, stem);
    expected.forEach(([txt, weight], idx) => {
      assertEq(findRun(doc.styledRuns[idx], txt).fontWeight, weight, `${stem}:${txt}`);
    });
  } else if (stem === "t04-sizes") {
    const expected: Array<[string, string, string | null]> = [
      ["default-size", "11pt", null],
      ["sz-24", "12pt", null],
      ["sz-28", "14pt", null],
      ["sz-21-odd", "10.5pt", null],
      ["sz-28-szCs-40", "14pt", "20pt"],
    ];
    assertEq(doc.styledRuns.length, expected.length, stem);
    expected.forEach(([txt, sz, szCs], idx) => {
      const r = findRun(doc.styledRuns[idx], txt);
      assertEq(r.fontSize, sz, `${stem}:${txt}`);
      if (szCs !== null) assertEq(r.fontSizeComplex, szCs, `${stem}:${txt}:szCs`);
    });
  } else if (stem === "t05-toggle-styles") {
    assertEq(doc.paragraphs, ["para-style-only para+char-style direct-b-0", "char-style-only"], stem);
    const p0 = doc.styledRuns[0];
    const p1 = doc.styledRuns[1];
    assertEq(findRun(p0, "para-style-only").fontWeight, "bold", stem);
    assertEq(findRun(p0, "para+char-style").fontWeight, "normal", stem);
    assertEq(findRun(p0, "direct-b-0").fontWeight, "normal", stem);
    assertEq(findRun(p1, "char-style-only").fontWeight, "bold", stem);
  } else if (stem === "t06-simple-table") {
    assertEq(doc.paragraphs, ["A1", "B1", "A2", "B2"], stem);
    assertEq(doc.tables.length, 1, stem);
    const tbl = doc.tables[0];
    assert(tbl.numCols === 2 && tbl.rows.length === 2, stem);
    assertEq(tbl.rows.map((r) => r.map((c) => c.text)), [["A1", "B1"], ["A2", "B2"]], stem);
    assertEq(tbl.rows.flat().filter((c) => c.covered).length, 0, stem);
  } else if (stem === "t07-merge-span") {
    assertEq(doc.paragraphs, ["merged", "top-right", "bottom-right"], stem);
    assertEq(doc.tables.length, 1, stem);
    const tbl = doc.tables[0];
    assert(tbl.rows[0][0].rowsSpanned === 2 && tbl.rows[0][0].text === "merged", stem);
    assertEq(tbl.rows[0][1].text, "top-right", stem);
    assert(tbl.rows[1][0].covered, stem);
    assertEq(tbl.rows[1][1].text, "bottom-right", stem);
  } else if (stem === "t08-fldSimple") {
    assertEq(doc.paragraphs, ["1"], stem);
    assert(!doc.paragraphs.join(" ").includes("PAGE"), stem);
  } else if (stem === "t09-numbered-list") {
    assertEq(doc.paragraphs, ["First", "Second"], stem);
    assertEq(doc.listItems.map((it) => [it.level, it.text]), [[1, "First"], [1, "Second"]], stem);
  } else if (stem === "t10-complex-nested-field") {
    if (kind === "docx") {
      assertEq(doc.paragraphs, ["Result: First"], stem);
      const joined = doc.paragraphs.join(" ");
      for (const bad of ["IF", "PAGE", "Other"]) assert(!joined.includes(bad), `${stem}: leaked ${bad}`);
    } else {
      assertEq(doc.paragraphs, ["Result: First (1)"], stem);
    }
  } else if (stem === "t11-vmerge-omitted-val") {
    assertEq(doc.paragraphs, ["top-span", "r0c2", "r1c2", "r2c0", "r2c1", "r2c2"], stem);
    const tbl = doc.tables[0];
    assert(tbl.numCols === 3 && tbl.rows.length === 3, stem);
    const anchor = tbl.rows[0][0];
    assert(anchor.text === "top-span" && anchor.rowsSpanned === 2 && anchor.colsSpanned === 2, stem);
    assert(tbl.rows[0][1].covered && tbl.rows[0][2].text === "r0c2", stem);
    assert(tbl.rows[1][0].covered && tbl.rows[1][1].covered && tbl.rows[1][2].text === "r1c2", stem);
    assertEq(tbl.rows[2].map((c) => c.text), ["r2c0", "r2c1", "r2c2"], stem);
  } else if (stem === "t12-numbering-override") {
    assertEq(doc.paragraphs, ["Item five", "Sub a", "Item six"], stem);
    assertEq(
      doc.listItems.map((it) => [it.level, it.text]),
      [[1, "Item five"], [2, "Sub a"], [1, "Item six"]],
      stem
    );
    const firstItem = doc.listItems[0];
    const lvl1 = doc.listStyles[firstItem.styleName]?.[1] ?? {};
    assert(firstItem.startValue === 5 || lvl1["start-value"] === "5", stem);
  } else if (stem === "t13-page-layout-landscape") {
    assertEq(doc.paragraphs, ["Landscape page"], stem);
    const mp = doc.masterPages.Standard;
    assert(mp !== undefined, stem);
    const pl = doc.pageLayouts[mp["page-layout-name"]] ?? {};
    assertEq(pl["page-width"], "11in", stem);
    assertEq(pl["page-height"], "8.5in", stem);
    assertEq(pl["print-orientation"], "landscape", stem);
    assertEq(pl["margin-left"], "0.75in", stem);
    assertEq(pl["margin-right"], "0.75in", stem);
  } else if (stem === "t14-headers-footers-titlepg") {
    assertEq(doc.paragraphs, ["Page one body", "Page two body"], stem);
    const mp = doc.masterPages.Standard;
    assert(mp !== undefined, stem);
    assertEq(mp.header, "Default Header", stem);
    assertEq(mp["header-first"], "First Page Header", stem);
  } else if (stem === "t15-paragraph-indents-spacing") {
    assertEq(doc.paragraphs, ["Hanging justify"], stem);
    const pp = doc.paraProps[0];
    assertEq(pp["text-align"], "justify", stem);
    assertEq(pp["margin-left"], "0.5in", stem);
    assertEq(pp["text-indent"], "-0.25in", stem);
    assertEq(pp["line-height"], "150%", stem);
  } else if (stem === "t16-page-break-keep") {
    assertEq(doc.paragraphs, ["Keep heading", "Page break block"], stem);
    assertEq(doc.paraProps[0]["keep-with-next"], "always", stem);
    assertEq(doc.paraProps[0]["keep-together"], "always", stem);
    assertEq(doc.paraProps[1]["break-before"], "page", stem);
  } else if (stem === "t17-hyperlinks-bookmarks") {
    assertEq(doc.paragraphs, ["See Example and Jump"], stem);
    assert(doc.bookmarks.includes("TargetSection"), stem);
    assertEq(
      doc.links.map((l) => [l.href, l.text]),
      [["https://example.org/docs", "Example"], ["#TargetSection", "Jump"]],
      stem
    );
  } else if (stem === "t18-footnotes-endnotes") {
    assertEq(doc.paragraphs, ["Body with note"], stem);
    assertEq(doc.notes.length, 1, stem);
    const n = doc.notes[0];
    assertEq([n.noteClass, n.citation, n.body], ["footnote", "1", "Footnote body text"], stem);
  } else if (stem === "t19-inline-image-drawing") {
    assertEq(doc.paragraphs, ["Inline image:"], stem);
    assertEq(doc.frames.length, 1, stem);
    const fr = doc.frames[0];
    assert(fr.anchorType === "as-char" && fr.width === "1in" && fr.height === "0.5in" && fr.hasImage && fr.desc === "Sample dot", stem);
  } else if (stem === "t20-decorations-borders") {
    assertEq(doc.paragraphs, ["underlined struck sup redtext hi", "Bordered line"], stem);
    const runs = doc.styledRuns[0];
    assertEq(findRun(runs, "underlined").underlineStyle, "solid", stem);
    assertEq(findRun(runs, "struck").lineThroughStyle, "solid", stem);
    assertEq(findRun(runs, "sup").textPosition, "super 58%", stem);
    assertEq(findRun(runs, "redtext").color.toLowerCase(), "#cc0000", stem);
    assertEq(findRun(runs, "hi").backgroundColor.toLowerCase(), "#ffff00", stem);
    assertEq(doc.paraProps[1]["border-bottom"], "1.5pt solid #0000ff", stem);
  } else if (stem === "t21-revisions-comments") {
    assertEq(doc.paragraphs, ["Keep new"], stem);
    assert(!doc.paragraphs.join(" ").includes("old"), stem);
    assertEq(doc.annotations.map((a) => [a.creator, a.text]), [["Reviewer", "Check wording"]], stem);
    const chSet = new Set(doc.trackedChanges.map((c) => `${c.kind}|${c.creator}|${c.text}`));
    assert(chSet.has("deletion|Reviewer|old"), stem);
    assert(chSet.has("insertion|Reviewer|new"), stem);
  } else if (stem === "t22-tabs-breaks-spaces") {
    assertEq(doc.paragraphs, ["Col1 A B Line2", "Page2"], stem);
    assertEq(doc.rawParagraphs[0], "Col1\tA   B\nLine2", stem);
    assertEq(doc.tabStops[0], [["2in", "right"], ["4in", "center"]], stem);
    assertEq(doc.paraProps[1]["break-before"], "page", stem);
  } else if (stem === "t23-fonts-scripts") {
    assertEq(doc.paragraphs, ["Latin 中文 مرحبا"], stem);
    const runs = doc.styledRuns[0];
    assertEq(findRun(runs, "Latin").fontName, "Liberation Serif", stem);
    assertEq(findRun(runs, "中文").fontNameAsian, "Noto Sans CJK SC", stem);
    assertEq(findRun(runs, "مرحبا").fontNameComplex, "Noto Sans Arabic", stem);
  } else if (stem === "t24-columns-bidi-sdt") {
    assertEq(doc.paragraphs, ["Section Heading", "RTL text", "Inside SDT"], stem);
    assertEq(doc.headings, [[1, "Section Heading"]], stem);
    assertEq(doc.paraProps[1]["writing-mode"], "rl-tb", stem);
    assert(doc.columnLayouts.some(([cnt, gap]) => cnt === 2 && gap === "0.5in"), stem);
  } else if (stem === "t25-advanced-tables") {
    assertEq(doc.paragraphs, ["HdrA", "HdrB", "BodyA", "Nested1", "AfterNested"], stem);
    assertEq(doc.tables.length, 2, stem);
    const [outer, inner] = doc.tables;
    assertEq(outer.headerRowCount, 1, stem);
    assertEq(outer.rows[0].map((c) => c.text), ["HdrA", "HdrB"], stem);
    assert(outer.rows[1][0].text === "BodyA" && outer.rows[1][1].text === "AfterNested", stem);
    assertEq(inner.rows[0][0].text, "Nested1", stem);
  } else if (stem === "t26-doc-defaults-meta") {
    assertEq(doc.paragraphs, ["Default sized line", "Override ten"], stem);
    assertEq(findRun(doc.styledRuns[0], "Default sized line").fontSize, "14pt", stem);
    assertEq(findRun(doc.styledRuns[1], "Override ten").fontSize, "10pt", stem);
    assertEq(doc.metaTitle, "Viewer Metadata Spec", stem);
    assertEq(doc.metaCreator, "Author", stem);
  } else if (stem === "t27-math-equation") {
    assertEq(doc.paragraphs, ["Formula:"], stem);
    assertEq(doc.mathExprs, [{ fracs: 1, tokens: ["x", "2", "+", "1"] }], stem);
  } else if (stem === "t28-mc-alternate-content") {
    assertEq(doc.paragraphs, ["Fallback wins", "Choice wins"], stem);
  } else if (stem === "t29-form-controls") {
    assertEq(doc.paragraphs, ["Applicant: Jane Doe", "Status: Approved", "Terms accepted"], stem);
  } else if (stem === "modern-comments-rprchange") {
    assertEq(doc.paragraphs, ["Bold final view reply target"], stem);
    const boldRun = findRun(doc.styledRuns[0], "Bold final view");
    assertEq([boldRun.fontWeight, boldRun.fontStyle], ["bold", "normal"], `${stem}: final view`);
    assertEq(
      doc.annotations,
      [
        { creator: "Reviewer", text: "Check bold formatting" },
        { creator: "Author", text: "Confirmed bold" },
      ],
      `${stem}: annotations`
    );
  } else if (stem === "toc-index-body-and-bib") {
    assertEq(
      doc.paragraphs,
      ["Contents", "1. Introduction ... 1", "1. Introduction", "See specification [ODF13] for details."],
      stem
    );
  } else {
    throw new Error(`unexpected fixture ${name}`);
  }
}

function verifySpreadsheetPair(
  stem: string,
  xlsxSheets: Map<string, SheetData>,
  odsSheets: Map<string, SheetData>,
  fodsSheets?: Map<string, SheetData>,
  xlsxPath?: string,
  odsPath?: string
): void {
  const xNames = Array.from(xlsxSheets.keys());
  const oNames = Array.from(odsSheets.keys());
  assertEq(xNames, oNames, `${stem}: sheet names`);
  for (const sh of xNames) {
    const xs = xlsxSheets.get(sh)!;
    const os = odsSheets.get(sh)!;
    assertEq(xs.merges, os.merges, `${stem}/${sh}: merges`);
    assertEq(xs.hiddenRows, os.hiddenRows, `${stem}/${sh}: hiddenRows`);
    assertEq(xs.printRanges, os.printRanges, `${stem}/${sh}: printRanges`);
    assertEq(xs.comments, os.comments, `${stem}/${sh}: comments`);
    assertEq(xs.hyperlinks, os.hyperlinks, `${stem}/${sh}: hyperlinks`);
    assertEq(xs.outlineRows, os.outlineRows, `${stem}/${sh}: outlineRows`);
    assertEq(Array.from(xs.cells.keys()).sort(cmpAscii), Array.from(os.cells.keys()).sort(cmpAscii), `${stem}/${sh}: coords`);
    for (const coord of xs.cells.keys()) {
      const xc = xs.cells.get(coord)!;
      const oc = os.cells.get(coord)!;
      assertEq([xc.valueType, xc.value], [oc.valueType, oc.value], `${stem}/${sh}:${coord}`);
      assert(Boolean(xc.formula) === Boolean(oc.formula), `${stem}/${sh}:${coord} formula mismatch`);
    }
    if (fodsSheets) {
      const fs = fodsSheets.get(sh);
      assert(fs !== undefined, `${stem}: FODS missing ${sh}`);
      for (const [coord, xc] of xs.cells.entries()) {
        const got = fs!.cells.get(coord)?.value;
        // LibreOffice Calc DataPilot emits "Total Result" for Excel's default "Grand Total" caption (odf.calc.dataPilotGrandTotalLabel).
        if (stem === "s08-pivottable-datapilot" && coord === "4,1" && xc.value === "Grand Total" && got === "Total Result") {
          continue;
        }
        assertEq(got, xc.value, `${stem} FODS ${coord}`);
      }
    }
  }
  if (stem === "s01-cells-strings-formulas") {
    assertEq(xNames, ["Summary", "Data"], stem);
    assertEq(xlsxSheets.get("Summary")!.cells.get("4,1")?.value, "Total", stem);
    const b4 = xlsxSheets.get("Summary")!.cells.get("4,2")!;
    assert(b4.value === "30" && b4.formula.includes("SUM"), stem);
    assertEq(xlsxSheets.get("Data")!.cells.get("1,1")?.value, "Second sheet note", stem);
  } else if (stem === "s02-dates-booleans-merges") {
    const s = xlsxSheets.get("Sheet1")!;
    assertEq(s.merges, ["A1:B1"], stem);
    assertEq(s.cells.get("1,1")?.value, "Merged Banner", stem);
    assertEq([s.cells.get("2,2")?.valueType, s.cells.get("2,2")?.value], ["boolean", "true"], stem);
    assertEq([s.cells.get("3,2")?.valueType, s.cells.get("3,2")?.value], ["date", "2024-03-15"], stem);
  } else if (stem === "s03-number-formats") {
    const s = xlsxSheets.get("Formats")!;
    assertEq([s.cells.get("1,2")?.valueType, s.cells.get("1,2")?.value], ["float", "1234.5"], stem);
    assertEq([s.cells.get("2,2")?.valueType, s.cells.get("2,2")?.value], ["percentage", "0.25"], stem);
    assertEq([s.cells.get("3,2")?.valueType, s.cells.get("3,2")?.value], ["float", "-42"], stem);
    assertEq([s.cells.get("4,2")?.valueType, s.cells.get("4,2")?.value], ["float", "0"], stem);
  } else if (stem === "s04-shared-formulas-names") {
    const s = xlsxSheets.get("Sheet1")!;
    assertEq(s.cells.get("2,3")?.value, "20", stem);
    assertEq(s.cells.get("3,3")?.formula, "B3*2", stem);
    assertEq(s.cells.get("3,3")?.value, "30", stem);
    assertEq(s.cells.get("4,2")?.value, "25", stem);
    if (xlsxPath && odsPath) {
      const xd = extractXlsxDefinedNames(xlsxPath).sort((a, b) => a.name.localeCompare(b.name));
      const od = extractOdsNamedExpressions(odsPath).sort((a, b) => a.name.localeCompare(b.name));
      assertEq(xd, od, `${stem}: defined names`);
      assertEq(xd, [{ name: "LocalCap", localSheetId: 0 }, { name: "Prices", localSheetId: null }], stem);
    }
  } else if (stem === "s05-tables-filters-print") {
    assertEq(xNames, ["Sales"], stem);
    const s = xlsxSheets.get("Sales")!;
    assertEq(s.hiddenRows, [3], `${stem}: hiddenRows`);
    assertEq(s.printRanges, ["A1:B4"], `${stem}: printRanges`);
    assertEq(s.cells.get("1,1")?.value, "Region", stem);
    assertEq(s.cells.get("2,2")?.value, "100", stem);
    assertEq(s.cells.get("3,1")?.value, "South", stem);
    assertEq(s.cells.get("4,2")?.value, "150", stem);
  } else if (stem === "s06-errors-arrays-1904") {
    assertEq(xNames, ["Sheet1"], stem);
    const s = xlsxSheets.get("Sheet1")!;
    assertEq([s.cells.get("1,1")?.valueType, s.cells.get("1,1")?.value], ["date", "2024-03-15"], stem);
    assertEq([s.cells.get("1,2")?.valueType, s.cells.get("1,2")?.value], ["float", "10"], stem);
    assertEq([s.cells.get("2,1")?.valueType, s.cells.get("2,1")?.value], ["error", "#DIV/0!"], stem);
    assertEq([s.cells.get("2,2")?.valueType, s.cells.get("2,2")?.value], ["float", "20"], stem);
  } else if (stem === "s07-comments-validation-links") {
    assertEq(xNames, ["Sheet1"], stem);
    const s = xlsxSheets.get("Sheet1")!;
    assertEq(s.comments, [{ ref: "B2", author: "Alice", text: "Check total" }], `${stem}: comments`);
    assertEq(s.hyperlinks, [{ ref: "A2", target: "https://example.org/spec" }], `${stem}: hyperlinks`);
    assertEq(s.cells.get("2,1")?.value, "Docs", `${stem}: A2`);
    assertEq(s.cells.get("2,2")?.value, "Open", `${stem}: B2`);
  } else if (stem === "s08-pivottable-datapilot") {
    assertEq(xNames, ["Data", "Pivot"], stem);
    const p = xlsxSheets.get("Pivot")!;
    assertEq(p.cells.get("2,1")?.value, "North", `${stem}: A2`);
    assertEq(p.cells.get("2,2")?.value, "175", `${stem}: B2`);
    assertEq(p.cells.get("3,1")?.value, "South", `${stem}: A3`);
    assertEq(p.cells.get("3,2")?.value, "50", `${stem}: B3`);
    assertEq(p.cells.get("4,1")?.value, "Grand Total", `${stem}: A4`);
    assertEq(p.cells.get("4,2")?.value, "225", `${stem}: B4`);
    if (xlsxPath && odsPath) {
      const xp = extractXlsxPivotTables(xlsxPath);
      const op = extractOdsDataPilots(odsPath);
      assertEq(xp, op, `${stem}: pivot tables`);
      assertEq(
        xp,
        [
          {
            name: "SalesPivot",
            targetRange: "Pivot!A1:B4",
            sourceRange: "Data!A1:B4",
            rowFields: ["Region"],
            dataFields: [{ field: "Amount", fn: "sum" }],
            grandTotal: "both",
          },
        ],
        stem
      );
    }
  } else if (stem === "s09-views-outlines-chart") {
    assertEq(xNames, ["Sheet1"], stem);
    const s = xlsxSheets.get("Sheet1")!;
    assertEq(s.hiddenRows, [2, 3], `${stem}: hiddenRows`);
    assertEq(
      s.outlineRows,
      [
        { row: 2, level: 1, hidden: true },
        { row: 3, level: 1, hidden: true },
      ],
      `${stem}: outlineRows`
    );
    assertEq(s.cells.get("4,1")?.value, "Total", `${stem}: A4`);
    assertEq(s.cells.get("4,2")?.value, "300", `${stem}: B4`);
    if (xlsxPath && odsPath) {
      const xc = extractXlsxCharts(xlsxPath);
      const oc = extractOdsCharts(odsPath);
      assertEq(xc, oc, `${stem}: charts`);
      assertEq(
        xc,
        [
          {
            kind: "bar",
            title: "Sales Q1-Q2",
            legendPos: "r",
            series: [
              {
                name: "Revenue",
                categories: ["Q1", "Q2"],
                values: ["120", "180"],
                cellRange: "Sheet1!B2:B3",
              },
            ],
          },
        ],
        stem
      );
    }
  } else if (stem === "s10-page-setup-breaks") {
    assertEq(xNames, ["Sheet1"], stem);
    const s = xlsxSheets.get("Sheet1")!;
    assertEq(s.cells.get("1,1")?.value, "Item", `${stem}: A1`);
    assertEq(s.cells.get("3,1")?.value, "Beta", `${stem}: A3`);
    assertEq(s.cells.get("4,2")?.value, "30", `${stem}: B4`);
    if (xlsxPath && odsPath) {
      const xp = extractXlsxPageSetup(xlsxPath);
      const op = extractOdsPageSetup(odsPath);
      assertEq(xp.get("Sheet1"), op.get("Sheet1"), `${stem}: pageSetup parity`);
      assertEq(
        xp.get("Sheet1"),
        {
          orientation: "landscape",
          pageOrder: "ltr",
          repeatHeaderRows: [1],
          breakBeforeRows: [3],
          header: { left: "Confidential", center: "{sheet}", right: "Page {page} of {pages}" },
        },
        stem
      );
    }
  } else {
    throw new Error(`unexpected spreadsheet fixture ${stem}`);
  }
}

function verifyPresentationPair(
  stem: string,
  pptxSlides: SlideData[],
  odpSlides: SlideData[],
  fodpSlides?: SlideData[],
  pptxPath?: string,
  odpPath?: string
): void {
  assertEq(pptxSlides.length, odpSlides.length, `${stem}: slide count`);
  pptxSlides.forEach((ps, idx) => {
    const os = odpSlides[idx];
    assertEq([ps.widthEmu, ps.heightEmu], [os.widthEmu, os.heightEmu], `${stem} slide ${idx} size`);
    assertEq(ps.notes, os.notes, `${stem} slide ${idx} notes`);
    assertEq(ps.groupCount, os.groupCount, `${stem} slide ${idx} groupCount`);
    assertEq(ps.tables, os.tables, `${stem} slide ${idx} tables`);
    assertEq(ps.transition, os.transition, `${stem} slide ${idx} transition`);
    assertEq(ps.hidden, os.hidden, `${stem} slide ${idx} hidden`);
    assertEq(ps.footerText, os.footerText, `${stem} slide ${idx} footerText`);
    assertEq(ps.comments, os.comments, `${stem} slide ${idx} comments`);
    assertEq(
      ps.shapes.map((s) => [s.placeholder, s.fillType, s.textLines, s.bulletItems]),
      os.shapes.map((s) => [s.placeholder, s.fillType, s.textLines, s.bulletItems]),
      `${stem} slide ${idx} shapes`
    );
    if (fodpSlides) {
      assertEq(
        ps.shapes.map((s) => s.textLines),
        fodpSlides[idx].shapes.map((s) => s.textLines),
        `${stem} slide ${idx} fodp`
      );
    }
  });
  if (stem === "p01-title-body-slide") {
    assertEq([pptxSlides[0].widthEmu, pptxSlides[0].heightEmu], [9144000, 6858000], stem);
    assertEq(
      pptxSlides[0].shapes.map((s) => [s.placeholder, s.textLines]),
      [["title", ["Quarterly Review"]], ["body", ["Point A", "Point B"]]],
      stem
    );
  } else if (stem === "p02-notes-zorder") {
    assertEq(pptxSlides[0].shapes.map((s) => s.textLines), [["Back"], ["Front"]], stem);
    assertEq(pptxSlides[0].notes, ["Presenter note"], stem);
  } else if (stem === "p03-shapes-group-table") {
    assertEq(pptxSlides[0].groupCount, 1, stem);
    assertEq(pptxSlides[0].shapes.map((s) => s.textLines), [["BoxOne"], ["BoxTwo"]], stem);
    assertEq(pptxSlides[0].tables, [[["Metric", "Value"], ["Score", "98"]]], stem);
  } else if (stem === "p04-theme-colors-gradients") {
    assertEq(
      pptxSlides[0].shapes.map((s) => [s.name, s.fillType, s.textLines]),
      [
        ["SchemeBox", "solid", ["AccentBox"]],
        ["GradientBox", "gradient", ["GradBox"]],
      ],
      stem
    );
  } else if (stem === "p05-transitions-size-links") {
    assertEq(pptxSlides.length, 2, stem);
    assertEq([pptxSlides[0].widthEmu, pptxSlides[0].heightEmu], [12192000, 6858000], stem);
    assertEq(pptxSlides[0].transition, "fade", stem);
    assertEq(pptxSlides[1].transition, "", stem);
    assertEq(pptxSlides[0].shapes.map((s) => s.textLines), [["Overview"]], stem);
    assertEq(pptxSlides[1].shapes.map((s) => s.textLines), [["Details"]], stem);
  } else if (stem === "p06-hidden-hf-bullets") {
    assertEq(pptxSlides.length, 2, stem);
    assertEq([pptxSlides[0].widthEmu, pptxSlides[0].heightEmu], [12192000, 6858000], stem);
    assertEq(pptxSlides[0].hidden, false, `${stem} slide 0 hidden`);
    assertEq(pptxSlides[0].footerText, "Confidential Q4", `${stem} slide 0 footer`);
    assertEq(
      pptxSlides[0].shapes.map((s) => [s.placeholder, s.textLines, s.bulletItems]),
      [
        ["title", ["Agenda"], []],
        [
          "body",
          ["Goals", "Sub-goal", "Timeline"],
          [
            { level: 0, text: "Goals" },
            { level: 1, text: "Sub-goal" },
            { level: 0, text: "Timeline" },
          ],
        ],
      ],
      `${stem} slide 0 shapes`
    );
    assertEq(pptxSlides[1].hidden, true, `${stem} slide 1 hidden`);
    assertEq(pptxSlides[1].footerText, "", `${stem} slide 1 footer`);
    assertEq(
      pptxSlides[1].shapes.map((s) => [s.placeholder, s.textLines, s.bulletItems]),
      [["title", ["Backup Appendix"], []]],
      `${stem} slide 1 shapes`
    );
  } else if (stem === "p07-comments-customshow") {
    assertEq(pptxSlides.length, 3, stem);
    assertEq(pptxSlides[0].shapes.map((s) => s.textLines), [["Intro"]], `${stem} slide 0 title`);
    assertEq(pptxSlides[1].shapes.map((s) => s.textLines), [["Deep Dive"]], `${stem} slide 1 title`);
    assertEq(pptxSlides[2].shapes.map((s) => s.textLines), [["Summary"]], `${stem} slide 2 title`);
    assertEq(pptxSlides[0].comments, [{ author: "Ada", text: "Check intro timing" }], `${stem} slide 0 comments`);
    assertEq(pptxSlides[1].comments, [], `${stem} slide 1 comments`);
    assertEq(pptxSlides[2].comments, [{ author: "Lin", text: "Add Q4 metric" }], `${stem} slide 2 comments`);
    if (pptxPath && odpPath) {
      const xp = extractPptxShowInfo(pptxPath);
      const op = extractOdpShowInfo(odpPath);
      assertEq(xp, op, `${stem}: show info`);
      assertEq(
        xp,
        {
          activeShow: "Executive",
          loop: true,
          customShows: [{ name: "Executive", slides: [3, 1] }],
        },
        stem
      );
    }
  } else if (stem === "p08-connectors-lines-arrows") {
    assertEq(pptxSlides.length, 1, stem);
    assertEq([pptxSlides[0].widthEmu, pptxSlides[0].heightEmu], [12192000, 6858000], stem);
    assertEq(pptxSlides[0].shapes.map((s) => s.textLines), [["Start"], ["End"]], stem);
    if (pptxPath && odpPath) {
      const xc = extractPptxConnectors(pptxPath);
      const oc = extractOdpConnectors(odpPath);
      assertEq(xc, oc, `${stem}: connectors`);
      assertEq(
        xc,
        [
          [
            {
              route: "standard",
              startShape: "Start",
              endShape: "End",
              widthEmu: 19050,
              cap: "round",
              dashed: true,
              startArrow: "",
              endArrow: "triangle",
            },
          ],
        ],
        stem
      );
    }
  } else if (stem === "p09-fmtscheme-sysclr-geom") {
    assertEq(pptxSlides.length, 1, stem);
    assertEq(
      pptxSlides[0].shapes.map((s) => [s.fillType, s.textLines]),
      [
        ["solid", ["FmtFill2"]],
        ["solid", ["BgFill1001"]],
      ],
      `${stem} slide 0 shapes`
    );
  } else {
    throw new Error(`unexpected presentation fixture ${stem}`);
  }
}

function stemMap(dir: string, ext: string): Map<string, string> {
  const m = new Map<string, string>();
  if (!existsSync(dir)) return m;
  for (const name of readdirSync(dir).sort(cmpAscii)) {
    if (name.endsWith(ext) && !name.startsWith("alloy-")) {
      m.set(basename(name, ext), join(dir, name));
    }
  }
  return m;
}

const STANDALONE_SS_STEMS = new Set(["dynamic-array-and-xlfn", "openformula-eval-and-3d"]);
const STANDALONE_PR_STEMS = new Set(["preset-guides-and-effects", "custom-shape-equations-3d"]);

function verifyStandaloneSpreadsheet(
  stem: string,
  kind: "xlsx" | "ods",
  path: string,
  fodsSheets?: Map<string, SheetData>
): void {
  const sheets = kind === "xlsx" ? extractXlsxSheets(path) : extractOdsSheets(path);
  if (stem === "dynamic-array-and-xlfn" && kind === "xlsx") {
    const s = sheets.get("Sheet1");
    assert(s !== undefined, `${stem}: missing Sheet1`);
    assertEq(s!.cells.get("1,4")?.value, "10", `${stem}: D1`);
    assertEq(s!.cells.get("2,4")?.value, "20", `${stem}: D2`);
    assertEq(s!.cells.get("1,5")?.value, "20", `${stem}: E1`);
    assert(Boolean(s!.cells.get("1,5")?.formula.includes("_xlfn.XLOOKUP")), `${stem}: E1 formula`);
    if (fodsSheets) {
      const fs = fodsSheets.get("Sheet1")!;
      assertEq(fs.cells.get("1,4")?.value, "10", `${stem} FODS D1`);
      assertEq(fs.cells.get("2,4")?.value, "20", `${stem} FODS D2`);
      assertEq(fs.cells.get("1,5")?.value, "20", `${stem} FODS E1`);
    }
  } else if (stem === "openformula-eval-and-3d" && kind === "ods") {
    const s1 = sheets.get("Sheet1");
    const s2 = sheets.get("Sheet2");
    assert(s1 !== undefined && s2 !== undefined, `${stem}: missing Sheet1/Sheet2`);
    assertEq(s1!.cells.get("1,1")?.value, "10", `${stem}: Sheet1!A1`);
    assertEq(s1!.cells.get("1,3")?.value, "35", `${stem}: Sheet1!C1`);
    assertEq(s1!.cells.get("1,4")?.value, "1", `${stem}: Sheet1!D1`);
    assertEq(s2!.cells.get("1,1")?.value, "25", `${stem}: Sheet2!A1`);
    if (fodsSheets) {
      const fs1 = fodsSheets.get("Sheet1")!;
      assertEq(fs1.cells.get("1,3")?.value, "35", `${stem} FODS C1`);
      assertEq(fs1.cells.get("1,4")?.value, "1", `${stem} FODS D1`);
    }
  } else {
    throw new Error(`unexpected standalone spreadsheet fixture ${kind}/${stem}`);
  }
}

function verifyStandalonePresentation(
  stem: string,
  kind: "pptx" | "odp",
  path: string,
  fodpSlides?: SlideData[]
): void {
  const slides = kind === "pptx" ? extractPptxSlides(path) : extractOdpSlides(path);
  if (stem === "preset-guides-and-effects" && kind === "pptx") {
    assertEq(slides.length, 1, stem);
    assertEq(slides[0].groupCount, 1, `${stem}: groupCount`);
    assertEq(
      slides[0].shapes.map((s) => [s.name, s.textLines]),
      [
        ["RoundedShadow", ["RoundedShadow"]],
        ["GroupedChild", ["GroupedBox"]],
      ],
      `${stem}: shapes`
    );
    if (fodpSlides) {
      assertEq(fodpSlides[0].groupCount, 1, `${stem} FODP groupCount`);
      assertEq(
        fodpSlides[0].shapes.map((s) => s.textLines),
        [["RoundedShadow"], ["GroupedBox"]],
        `${stem} FODP shapes`
      );
    }
  } else if (stem === "custom-shape-equations-3d" && kind === "odp") {
    assertEq(slides.length, 1, stem);
    assertEq(
      slides[0].shapes.map((s) => [s.name, s.textLines]),
      [["ParametricBox", ["Parametric"]]],
      `${stem}: shapes`
    );
    if (fodpSlides) {
      assertEq(
        fodpSlides[0].shapes.map((s) => s.textLines),
        [["Parametric"]],
        `${stem} FODP shapes`
      );
    }
  } else {
    throw new Error(`unexpected standalone presentation fixture ${kind}/${stem}`);
  }
}

function main(): number {
  let failures = 0;
  const soffice = which("soffice");
  if (!soffice) {
    console.log("SKIP libreoffice writer differential (soffice not found)");
  } else {
    const targets: Array<[string, string, string]> = [];
    for (const name of readdirSync(join(ROOT, "corpus", "docx")).sort(cmpAscii)) {
      if (name.endsWith(".docx") && !name.startsWith("alloy-")) {
        targets.push([name, "docx", join(ROOT, "corpus", "docx", name)]);
      }
    }
    for (const name of readdirSync(join(ROOT, "corpus", "odt")).sort(cmpAscii)) {
      if (name.endsWith(".odt") && !name.startsWith("alloy-")) {
        targets.push([name, "odt", join(ROOT, "corpus", "odt", name)]);
      }
    }
    const fodtDocs = batchConvert(targets, soffice, "fodt", parseFodt);
    for (const [name, kind, path] of targets) {
      try {
        const refParas = kind === "docx" ? extractDocxParagraphs(path) : extractOdtParagraphs(path);
        const doc = fodtDocs.get(path) ?? convertToFodt(path, soffice);
        verifyWriterFixture(name, kind, refParas, doc);
        if (name.startsWith("t27-math-equation")) {
          const refMath = kind === "docx" ? extractDocxMathExprs(path) : extractOdtMathExprs(path);
          assertEq(refMath, doc.mathExprs, `${name}: math ref vs fodt`);
        }
        if (name.startsWith("t29-form-controls")) {
          const refForms = kind === "docx" ? extractDocxFormControls(path) : extractOdtFormControls(path);
          assertEq(
            refForms,
            [
              { name: "Agree", kind: "checkbox", value: "", checked: true, options: [] },
              { name: "Applicant", kind: "text", value: "Jane Doe", checked: null, options: [] },
              { name: "Status", kind: "dropdown", value: "Approved", checked: null, options: ["Approved", "Pending"] },
            ],
            `${name}: form controls`
          );
        }
        console.log(`OK   ${kind}/${name}`);
      } catch (err) {
        console.error(`FAIL ${kind}/${name}: ${err instanceof Error ? err.message : String(err)}`);
        failures++;
      }
    }
  }

  const xlsxStems = stemMap(join(ROOT, "corpus", "xlsx"), ".xlsx");
  const odsStems = stemMap(join(ROOT, "corpus", "ods"), ".ods");
  const pairedXlsxStems = Array.from(xlsxStems.keys()).filter((k) => !STANDALONE_SS_STEMS.has(k));
  const pairedOdsStems = Array.from(odsStems.keys()).filter((k) => !STANDALONE_SS_STEMS.has(k));
  const ssShared = pairedXlsxStems.filter((k) => odsStems.has(k)).sort(cmpAscii);
  if (pairedXlsxStems.length !== pairedOdsStems.length || ssShared.length !== pairedXlsxStems.length) {
    console.error("FAIL spreadsheet stem mismatch");
    failures++;
  }
  const localc = which("localc");
  let fodsMap = new Map<string, Map<string, SheetData>>();
  if (soffice && localc) {
    const ssTargets: Array<[string, string, string]> = [
      ...Array.from(xlsxStems.values()).map((p): [string, string, string] => [basename(p), "xlsx", p]),
      ...Array.from(odsStems.values()).map((p): [string, string, string] => [basename(p), "ods", p]),
    ];
    fodsMap = batchConvert(ssTargets, soffice, "fods", parseFods);
  } else {
    console.log("SKIP libreoffice fods (localc not installed)");
  }
  for (const stem of ssShared) {
    try {
      const xs = extractXlsxSheets(xlsxStems.get(stem)!);
      const os = extractOdsSheets(odsStems.get(stem)!);
      verifySpreadsheetPair(stem, xs, os, fodsMap.get(xlsxStems.get(stem)!), xlsxStems.get(stem)!, odsStems.get(stem)!);
      if (fodsMap.has(odsStems.get(stem)!)) {
        verifySpreadsheetPair(stem, xs, os, fodsMap.get(odsStems.get(stem)!), xlsxStems.get(stem)!, odsStems.get(stem)!);
      }
      console.log(`OK   spreadsheet/${stem}`);
    } catch (err) {
      console.error(`FAIL spreadsheet/${stem}: ${err instanceof Error ? err.message : String(err)}`);
      failures++;
    }
  }
  for (const [kind, map] of [["xlsx", xlsxStems], ["ods", odsStems]] as const) {
    for (const [stem, path] of map.entries()) {
      if (!STANDALONE_SS_STEMS.has(stem)) continue;
      try {
        verifyStandaloneSpreadsheet(stem, kind, path, fodsMap.get(path));
        console.log(`OK   ${kind}/${stem}`);
      } catch (err) {
        console.error(`FAIL ${kind}/${stem}: ${err instanceof Error ? err.message : String(err)}`);
        failures++;
      }
    }
  }

  const pptxStems = stemMap(join(ROOT, "corpus", "pptx"), ".pptx");
  const odpStems = stemMap(join(ROOT, "corpus", "odp"), ".odp");
  const pairedPptxStems = Array.from(pptxStems.keys()).filter((k) => !STANDALONE_PR_STEMS.has(k));
  const pairedOdpStems = Array.from(odpStems.keys()).filter((k) => !STANDALONE_PR_STEMS.has(k));
  const prShared = pairedPptxStems.filter((k) => odpStems.has(k)).sort(cmpAscii);
  if (pairedPptxStems.length !== pairedOdpStems.length || prShared.length !== pairedPptxStems.length) {
    console.error("FAIL presentation stem mismatch");
    failures++;
  }
  const loimpress = which("loimpress");
  let fodpMap = new Map<string, SlideData[]>();
  if (soffice && loimpress) {
    const prTargets: Array<[string, string, string]> = [
      ...Array.from(pptxStems.values()).map((p): [string, string, string] => [basename(p), "pptx", p]),
      ...Array.from(odpStems.values()).map((p): [string, string, string] => [basename(p), "odp", p]),
    ];
    fodpMap = batchConvert(prTargets, soffice, "fodp", parseFodp);
  } else {
    console.log("SKIP libreoffice fodp (loimpress not installed)");
  }
  for (const stem of prShared) {
    try {
      const ps = extractPptxSlides(pptxStems.get(stem)!);
      const os = extractOdpSlides(odpStems.get(stem)!);
      verifyPresentationPair(stem, ps, os, fodpMap.get(pptxStems.get(stem)!), pptxStems.get(stem)!, odpStems.get(stem)!);
      if (fodpMap.has(odpStems.get(stem)!)) {
        verifyPresentationPair(stem, ps, os, fodpMap.get(odpStems.get(stem)!), pptxStems.get(stem)!, odpStems.get(stem)!);
      }
      console.log(`OK   presentation/${stem}`);
    } catch (err) {
      console.error(`FAIL presentation/${stem}: ${err instanceof Error ? err.message : String(err)}`);
      failures++;
    }
  }
  for (const [kind, map] of [["pptx", pptxStems], ["odp", odpStems]] as const) {
    for (const [stem, path] of map.entries()) {
      if (!STANDALONE_PR_STEMS.has(stem)) continue;
      try {
        verifyStandalonePresentation(stem, kind, path, fodpMap.get(path));
        console.log(`OK   ${kind}/${stem}`);
      } catch (err) {
        console.error(`FAIL ${kind}/${stem}: ${err instanceof Error ? err.message : String(err)}`);
        failures++;
      }
    }
  }

  if (failures > 0) {
    console.error(`${failures} differential failure(s)`);
    return 1;
  }
  console.log("Differential verification passed for all corpus fixtures");
  return 0;
}

process.exit(main());
