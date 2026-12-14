---
id: "odf/openformula-errors-arrays"
title: "ODF OpenFormula Errors, Matrix Spans, Bracket References, and Null-Date Epoch"
format: "ODF Spreadsheet (ODS) / OpenFormula"
elements: ["table:formula","table:number-matrix-rows-spanned","table:number-matrix-columns-spanned","table:null-date"]
facts: ["odf.of.prefixAndErrorTokens","odf.of.matrixArrayAttrs","odf.of.sheetRefBrackets","odf.of.rangeOperators","odf.of.nullDateEpoch","odf.openFormulaErrorsArrays.viewer"]
tests: ["corpus/ods/s06-errors-arrays-1904.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF OpenFormula Errors, Matrix Spans, Bracket Refs, and Null Date

**What a viewer does with it:** interpret `of:=` OpenFormula expressions, normalize canonical `#` error outputs in formula cells, honor `table:number-matrix-*-spanned` array regions, and align `table:null-date` with ISO `office:date-value` attributes.

## OpenFormula errors and matrix dimensions

Formula-backed cells yielding canonical tokens such as `#DIV/0!` or `#N/A` carry the token in `<text:p>` while matrix expressions declare spanned width and height on the top-left origin cell. Reference operators use `!` for intersection and `~` for union inside square-bracketed locators (`['My Sheet'.A1]`).

## Calculation zero date

`<table:calculation-settings>` holds `<table:null-date table:date-value="..."/>` (e.g. `1904-01-01`) for serial arithmetic while stored cells carry explicit ISO dates.

- Map canonical error text inside formula cells to `"error"` typed results.
- Keep square brackets and single quotes intact when normalizing quoted sheet names.
