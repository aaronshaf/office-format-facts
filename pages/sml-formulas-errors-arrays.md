---
id: "sml/formulas-errors-arrays"
title: "OOXML SpreadsheetML Error Tokens, Array Formulas, Quoting, and 1904 Epoch"
format: "OOXML SpreadsheetML"
elements: ["c/@t='e'","f/@t='array'","f/@ref","workbookPr/@date1904"]
facts: ["sml.formula.errorTokens","sml.formula.arraySpill","sml.formula.sheetRefQuoting","sml.formula.rangeOperators","sml.formula.errorPropagation","sml.formula.date1904Workbook","sml.formulasErrorsArrays.viewer"]
tests: ["corpus/xlsx/s06-errors-arrays-1904.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Errors, Array Spills, Sheet Quoting, and 1904 Epoch

**What a viewer does with it:** surface `c/@t="e"` error tokens identically to `#DIV/0!`/`#N/A` results, track `f/@t="array"` dimensions without losing neighbor values, quote irregular sheet identifiers cleanly, and respect `workbookPr/@date1904` when converting numeric date serials.

## Error values and matrix arrays

Typed error cells carry `t="e"` alongside one of the seven standard `#` tokens (`#NULL!`, `#DIV/0!`, `#VALUE!`, `#REF!`, `#NAME?`, `#NUM!`, `#N/A`). Matrix array formulas anchor at the origin cell via `f/@t="array"` and `f/@ref`. Strict operators pass the leftmost error forward unless caught by conditional functions.

## Epochs and reference syntax

Enabling `workbookPr/@date1904="1"` bases serial numbers cleanly on `1904-01-01` (shifting serial values by `1462` days relative to post-leap `1900` dates). Reference operators pair range `:`, intersection space, and union `,`.

- Classify `c/@t="e"` as typed errors cleanly.
- Read `workbookPr/@date1904` before formatting any date-styled cell.
- Quote non-simple sheet identifiers before joining `!A1` coordinates.
