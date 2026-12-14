---
id: "sml/formulas-errors-arrays"
title: "OOXML SpreadsheetML Error Tokens, Array Formulas, Quoting, and 1904 Epoch"
format: "OOXML SpreadsheetML"
elements: ["c/@t='e'","c/@cm","f/@t='array'","f/@ref","calcPr/@refMode","workbookPr/@date1904"]
facts: ["sml.formula.errorTokens","sml.formula.arraySpill","sml.formula.sheetRefQuoting","sml.formula.rangeOperators","sml.formula.errorPropagation","sml.formula.date1904Workbook","sml.formula.cellFormulaTypes","sml.formula.dynamicArrayMetadata","sml.formula.refOperatorPrecedence","sml.formula.structuredTableRefs","sml.formula.implicitIntersectionAt","sml.formula.refModeSerialization","sml.formulasErrorsArrays.viewer"]
tests: ["corpus/xlsx/s06-errors-arrays-1904.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Errors, Array Spills, Sheet Quoting, and 1904 Epoch

**What a viewer does with it:** surface `c/@t="e"` error tokens identically to `#DIV/0!`/`#N/A` results, distinguish `normal`/`array`/`dataTable`/`shared` formula types and dynamic array `c/@cm` metadata, parse A1 XML formula syntax (with reference precedence, sheet quoting, structured table refs, and `_xlfn.SINGLE`), and respect `workbookPr/@date1904`.

## Error tokens, formula types, and dynamic array spills

Typed error cells carry `c/@t="e"` alongside one of the seven standard `#` tokens (`#NULL!`, `#DIV/0!`, `#VALUE!`, `#REF!`, `#NAME?`, `#NUM!`, `#N/A`). Strict operators surface the leftmost error operand encountered left-to-right, whereas branching functions such as `IF` and `IFERROR` suppress errors in untaken arguments.

`c/f/@t` (`ST_CellFormulaType`) defaults to `normal` (scalar expression) and also supports `array` (CSE or dynamic spill anchored at top-left `f/@ref` while dependent cells store evaluated results), `dataTable` (what-if sensitivity table configured by `@ref`, `@dt2D`, `@dtr`, `@r1`, `@r2`, `@del1`, `@del2`), and `shared` (`@si` and master `@ref`). Volatile expressions set `f/@ca="1"`. Dynamic spill arrays are distinguished from legacy CSE arrays via `/xl/metadata.xml`: `metadataTypes/metadataType[@name='XLDAPR', @cellMeta='1']` paired with `futureMetadata[@name='XLDAPR']/bk/extLst/ext[@uri='{BDBB8CDC-FA1E-496E-A857-3C3F30C029C3}']/xda:dynamicArrayProperties[@fDynamic='1', @fCollapsed='0']`; in Excel packages, origin `c/@cm` uses a 1-based index into `cellMetadata/bk` (whereas ISO/ECMA prose describes 0-based `@cm`).

## Reference syntax, operators, structured tables, and epochs

Regardless of whether `workbook/calcPr/@refMode` is `'A1'` (default) or `'R1C1'`, all XML `c/@r` addresses, `f/@ref` ranges, and `c/f` formula strings serialize strictly in A1 notation (`refMode` only toggles UI display and entry). Cross-sheet citations enclose worksheet names in single quotes when the title starts outside letters or underscore, includes spaces or punctuation, or could clash with A1 coordinates.

Reference operators bind from highest to lowest precedence: `:` (range bounding box), space (rectangular intersection, yielding `#NULL!` on disjoint ranges), and `,` (multi-area union, requiring extra parentheses inside function calls such as `AREAS((A1:A3,C1:C3))` so union commas are not read as argument separators). Structured table references use specifiers `[#All]`, `[#Data]`, `[#Headers]`, `[#Totals]`, `[#This Row]` (and combinations `[#Headers],[#Data]` or `[#Data],[#Totals]`), forms like `TableName[[#Headers],[ColumnName]]` or `[[#This Row],[ColumnName]]`, and `'` prefix escaping before `[`, `]`, `#`, and `'` inside column captions. Explicit UI `@` implicit intersection serializes as `_xlfn.SINGLE(expr)` (recording feature `'microsoft.com:Single'` in `calcFeatures`), yielding `#VALUE!` on unaligned multi-cell ranges or multi-cell array results. Setting `workbookPr/@date1904="1"` shifts serial 0 to `1904-01-01` and bypasses the synthetic 1900 leap day.

## Viewer checklist

- Interpret `c/@t="e"` as a typed error token rather than plain string text.
- Check `workbookPr/@date1904` before resolving any date-formatted serial cell.
- Read `f/@ref` array extent on the origin cell without failing on trailing cached results.
- Quote non-simple worksheet names cleanly when formatting cross-sheet citations.
