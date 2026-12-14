---
id: "odf/spreadsheet-cells"
title: "ODF spreadsheets, typed values, repeats, and merges"
format: "OpenDocument Spreadsheet"
elements: ["office:spreadsheet","table:table","table:table-row","table:table-cell","table:covered-table-cell","table:null-date"]
facts: ["odf.calc.container","odf.calc.cellTypes","odf.calc.displayText","odf.calc.repeats","odf.calc.formula","odf.calc.merges","odf.calc.dateEpoch","odf.calc.viewer"]
tests: ["corpus/ods/s01-cells-strings-formulas.ods", "corpus/ods/s02-dates-booleans-merges.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF spreadsheets, typed values, and repeats

**What a viewer does with it:** iterate `table:table` tabs inside `office:spreadsheet`, clamp huge trailing repeat counts on empty rows/columns, display cached `text:p` text or typed values, and handle `table:covered-table-cell` placeholders.

## Sheets, typed values, and cached formulas

Each sheet tab is a `table:table` named via `table:name` inside `office:body/office:spreadsheet`. Every `table:table-cell` encodes its machine type via `office:value-type` (`float`, `percentage`, `currency`, `date`, `time`, `boolean`, `string`) paired with typed attributes and cached display `text:p` children. Formulas carry `table:formula` (`of:=...`) alongside cached output.

## Run-length repeats, merges, and null date

`table:number-columns-repeated` and `table:number-rows-repeated` compress identical or blank grid entries; viewers must cap large trailing empty repeats to populated bounds to avoid allocating millions of cells. Merged rectangles use span attributes plus explicit `table:covered-table-cell` markers, and date serials default to `1899-12-30` (`table:null-date`).

## Viewer checklist

- Trim trailing empty repeated rows and columns down to non-empty sheet extents.
- Prefer cached `text:p` strings or typed value attributes over evaluating `table:formula`.
- Count `table:covered-table-cell` slots when tracking column coordinates across merged spans.
