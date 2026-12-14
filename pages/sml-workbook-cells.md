---
id: "sml/workbook-cells"
title: "SpreadsheetML workbooks, sheets, cells, shared strings, and dates"
format: "OOXML SpreadsheetML"
elements: ["sheets","sheet","dimension","row","c","f","v","is","si","r","rPh","mergeCell","xf"]
facts: ["sml.ns","sml.workbook.sheets","sml.cell.ref","sml.cell.types","sml.sharedStrings","sml.formula.cached","sml.dates.epoch","sml.mergeCells","sml.styles.xf","sml.worksheet.rowAndImplicitRef","sml.richText.runsAndPreserve","sml.viewer"]
tests: ["corpus/xlsx/s01-cells-strings-formulas.xlsx", "corpus/xlsx/s02-dates-booleans-merges.xlsx", "corpus/xlsx/alloy-bad-sst-index.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML workbooks, cells, and shared strings

**What a viewer does with it:** follow `sheets/sheet` relationships in `/xl/workbook.xml` under the SpreadsheetML main namespace (`http://schemas.openxmlformats.org/spreadsheetml/2006/main`), resolve explicit or implicit `row`/`c` coordinates, decode all `c/@t` types (including `d`) and shared or inline rich text, display cached `<v>` results, and apply `date1904` epoch rules.

## Workbook sheets, implicit coordinates, and cell addressing

`/xl/workbook.xml` lists ordered `sheets/sheet` tabs carrying `name`, stable numeric `sheetId`, relationship `r:id` resolving `/xl/worksheets/sheetN.xml` via `workbook.xml.rels`, and visibility `state` (`visible` default, `hidden`, `veryHidden`). On a worksheet, optional `worksheet/dimension/@ref` gives only an advisory A1 bounding box that may lag the actual populated cells.

Inside `sheetData`, `row/@r` holds 1-based ascending row indices (`1..1048576`); when `row/@r` is omitted, the row index advances by 1 from the preceding row. Cell `c/@r` addresses pair bijective base-26 uppercase column letters (`A=1`..`Z=26`, `AA=27`..`XFD=16384`) with the 1-based row integer, and omitting `c/@r` places the cell one column to the right of the preceding `c` in that row (or column `A` for the first `c`).

## Cell value types, rich text, and cached formulas

Attribute `c/@t` (`ST_CellType`) selects how cell content is decoded:

- omitted or `n`: numeric value in `c/v`
- `s`: zero-based index inside `c/v` into `sst/si` entries in `/xl/sharedStrings.xml`
- `b`: boolean `'0'` or `'1'` inside `c/v`
- `d`: ISO 8601 date or date-time string inside `c/v`
- `e`: error token such as `#DIV/0!` or `#N/A` inside `c/v`
- `str`: cached formula string result inside `c/v`
- `inlineStr`: inline plain or rich string stored directly under `c/is`

Both `sst/si` and `c[@t='inlineStr']/is` contain either one plain `t` child or an ordered sequence of `r` rich-text runs pairing `rPr` (`rFont`, `sz`, `color`, `b`, `i`, `u`, `strike`, `vertAlign`) with `t`. Preserve leading, trailing, and repeated spaces when `t/@xml:space='preserve'` is set, and exclude optional `rPh` phonetic (furigana) runs when concatenating display text. Static viewers render cached `c/v` per `c/@t` without recalculating `c/f`, pairing each cell's `c/@s` index with `/xl/styles.xml` (`styleSheet/cellXfs/xf` binding `numFmtId`, `fontId`, `fillId`, `borderId`, and `alignment`).

## Merges and date epochs

Merged ranges live in `mergeCells/mergeCell/@ref` (`A1:B2`), where the top-left cell holds displayed content and spanned slots render empty. When converting numeric date serials, check `workbookPr/@date1904`: the default 1900 date system retains legacy serial `60` as `1900-02-29`, whereas `date1904='1'` shifts serial dates forward by `1462` days.

## Viewer checklist

- Decode column labels with bijective base-26 arithmetic (`A=1`, `Z=26`, `AA=27`, `XFD=16384`) and advance omitted `row/@r`/`c/@r` indices sequentially.
- Load `/xl/sharedStrings.xml`, resolve `t="s"` indices before applying number formatting, and strip `rPh` phonetic runs from concatenated `si`/`is` strings.
- Adjust date serial conversions by `workbookPr/@date1904` (`1462`-day offset) and account for legacy serial `60`.
