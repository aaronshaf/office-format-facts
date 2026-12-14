---
id: "sml/workbook-cells"
title: "SpreadsheetML workbooks, sheets, cells, shared strings, and dates"
format: "OOXML SpreadsheetML"
elements: ["sheets","sheet","c","f","v","is","si","mergeCell","xf"]
facts: ["sml.ns","sml.workbook.sheets","sml.cell.ref","sml.cell.types","sml.sharedStrings","sml.formula.cached","sml.dates.epoch","sml.mergeCells","sml.styles.xf","sml.viewer"]
tests: ["corpus/xlsx/s01-cells-strings-formulas.xlsx", "corpus/xlsx/s02-dates-booleans-merges.xlsx", "corpus/xlsx/alloy-bad-sst-index.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML workbooks, cells, and shared strings

**What a viewer does with it:** follow `sheets/sheet` relationships in `/xl/workbook.xml`, decode bijective base-26 cell addresses, dereference shared strings via `/xl/sharedStrings.xml`, render cached `<v>` results, and apply `date1904` epoch rules.

## Workbook sheets and A1 cell coordinates

`/xl/workbook.xml` lists ordered `sheet` tabs linking worksheet parts via `r:id` and visibility `state` (`visible`, `hidden`, `veryHidden`). Cell `c/@r` addresses combine uppercase bijective base-26 column letters (`A=1` through `XFD=16384`) with 1-based row numbers.

## Cell value types and cached formulas

Attribute `c/@t` selects how `c/v` is decoded: omitted/`n` means numeric, `s` indexes 0-based `sst/si` entries in `/xl/sharedStrings.xml`, `b` is boolean `0`/`1`, `e` is an error code string, `str` holds a cached formula string, and `inlineStr` stores inline text under `c/is`. Viewers display `<v>` directly alongside cell formatting from `/xl/styles.xml` (`c/@s -> cellXfs/xf`) without running formula recalculation.

## Merges and date epochs

Merged ranges live in `mergeCells/mergeCell/@ref`, where only the top-left cell contains rendered text. When parsing serial dates, check `workbookPr/@date1904` (`offset_days = 1462` vs the 1900 epoch) and remember legacy serial `60` (`1900-02-29`).

## Viewer checklist

- Decode column labels with bijective base-26 arithmetic (`A=1`, `Z=26`, `AA=27`, `XFD=16384`).
- Load `/xl/sharedStrings.xml` and map `t="s"` indices before painting cell values.
- Adjust date serial conversions by `workbookPr/@date1904` and account for serial `60`.
