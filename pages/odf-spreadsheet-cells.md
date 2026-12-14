---
id: "odf/spreadsheet-cells"
title: "ODF spreadsheets, typed values, repeats, and merges"
format: "OpenDocument Spreadsheet"
elements: ["office:spreadsheet","table:table","table:table-column","table:table-row","table:table-cell","table:covered-table-cell","table:null-date"]
facts: ["odf.calc.container","odf.calc.cellTypes","odf.calc.displayText","odf.calc.repeats","odf.calc.formula","odf.calc.merges","odf.calc.dateEpoch","odf.calc.cellValueTypeAttrs","odf.calc.repeatExpansionBounds","odf.calc.coveredCellSpans","odf.calc.matrixCellSpans","odf.calc.richTextAndFormulaPrefix","odf.calc.viewer"]
tests: ["corpus/ods/s01-cells-strings-formulas.ods", "corpus/ods/s02-dates-booleans-merges.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF spreadsheets, typed values, and repeats

**What a viewer does with it:** iterate `table:table` tabs inside `office:body/office:spreadsheet` (`application/vnd.oasis.opendocument.spreadsheet`), decode all seven `@office:value-type` attributes and multi-paragraph `text:p` content, clip huge trailing repeat counts on empty rows/columns, advance cursor coordinates across `table:covered-table-cell` merge placeholders, and distinguish visual merges from matrix spills.

## Sheets, typed values, and inline rich text

Each sheet tab is a direct `table:table` child named via `@table:name` inside `office:body/office:spreadsheet`. Every `table:table-cell` declares its machine type via `@office:value-type` paired with typed attributes:

- `float`: `@office:value` (`xsd:double` decimal number)
- `percentage`: `@office:value` (`xsd:double` fraction where `0.15` represents 15%)
- `currency`: `@office:value` plus optional `@office:currency` (3-letter ISO 4217 code or currency token)
- `date`: `@office:date-value` (ISO 8601 `xsd:date` `YYYY-MM-DD` or `xsd:dateTime`)
- `time`: `@office:time-value` (ISO 8601 `xsd:duration` `PTnHnMnS`)
- `boolean`: `@office:boolean-value` (`true` or `false`)
- `string`: optional `@office:string-value` (falling back to paragraph character content when absent)

Cached display text lives inline in `text:p` children: multiple `text:p` elements inside one cell represent hard line breaks joined by `\n`, while styled substrings nest `text:span[@text:style-name]`, run-length spaces `text:s[@text:c]`, and `text:tab`. Formulas store a QName-prefixed expression in `@table:formula` defaulting to OpenFormula (`urn:oasis:names:tc:opendocument:xmlns:of:1.2`, e.g. `of:=SUM([.A1:.A5])` or forced-recalc `of:==NOW()`) alongside cached `office:value` and `text:p`.

## Run-length repeats, visual merges, matrix spills, and null date

`table:number-columns-repeated` and `table:number-rows-repeated` default to `1` and compress runs across `table:table-column` (default cell styles and widths), `table:table-row` (duplicating the entire row cell sequence), `table:table-cell`, and `table:covered-table-cell` (advancing the 0-based column cursor by `@table:number-columns-repeated`). Because producers often pad sheets to maximum capacity (such as `1024` or `16384` columns and `1048576` rows), consumers must clip trailing empty repeated rows and columns to populated or styled sheet bounds.

Visual merges place `positiveInteger` `@table:number-columns-spanned` and `@table:number-rows-spanned` counts (default `1`) on the top-left origin `table:table-cell`, while every non-origin cell inside the spanned rectangle must appear in row/column stream order as `table:covered-table-cell` (optionally compressed via `@table:number-columns-repeated`). By contrast, matrix array spills use `@table:number-matrix-columns-spanned` and `@table:number-matrix-rows-spanned` (`positiveInteger`), and neighbor slots remain ordinary `table:table-cell` elements carrying cached typed values and `text:p` results. Serial date calculations read `table:null-date/@table:date-value`, defaulting to `1899-12-30` when omitted.

## Viewer checklist

- Prune large trailing empty `table:number-columns-repeated` and `table:number-rows-repeated` runs to populated sheet bounds.
- Prefer cached `text:p` strings (joining multiple paragraphs with `\n`) or formatted typed attributes instead of executing `table:formula`.
- Advance grid column indices across `table:covered-table-cell` elements after merged spans while keeping matrix spill neighbors as regular `table:table-cell` slots.
