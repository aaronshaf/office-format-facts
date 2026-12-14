---
id: "odf/openformula-errors-arrays"
title: "ODF OpenFormula Errors, Matrix Spans, Bracket References, and Null-Date Epoch"
format: "ODF Spreadsheet (ODS) / OpenFormula"
elements: ["table:formula","table:number-matrix-rows-spanned","table:number-matrix-columns-spanned","table:calculation-settings","table:null-date"]
facts: ["odf.of.prefixAndErrorTokens","odf.of.matrixArrayAttrs","odf.of.sheetRefBrackets","odf.of.rangeOperators","odf.of.nullDateEpoch","odf.of.expressionPrefixGrammar","odf.of.externalIriAndQuotedRefs","odf.of.errorTaxonomyAndCodes","odf.of.evaluationModesAndInlineArrays","odf.of.cubeRange3D","odf.of.emptyCellCoercion","odf.openFormulaErrorsArrays.viewer"]
tests: ["corpus/ods/s06-errors-arrays-1904.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF OpenFormula Errors, Matrix Spans, Bracket Refs, and Null Date

**What a viewer does with it:** interpret `of:=` and `of:==` OpenFormula expressions, classify canonical `#` errors (and `ERROR.TYPE` codes), honor `table:number-matrix-*-spanned` array regions and `{;|}` inline arrays, parse bracketed references (`:` range, `!` intersection, `~` union, 3D cuboids, external IRIs), and align `table:null-date` with ISO `office:date-value`.

## Prefix grammar, error taxonomy, and empty-cell coercion

`table:formula` defaults to the OpenFormula namespace (`urn:oasis:names:tc:opendocument:xmlns:of:1.2`, prefix `of:`), introducing normal formulas with `of:=expr` and forced-recalculation formulas with `of:==expr`. Function parameters separate strictly with `;` (never locale commas), and unquoted whitespace is ignored.

The seven canonical error tokens map 1:1 to `ERROR.TYPE` codes: `1` `#NULL!`, `2` `#DIV/0!`, `3` `#VALUE!`, `4` `#REF!`, `5` `#NAME?`, `6` `#NUM!`, and `7` mandatory `#N/A` (matching lexical `'#' [A-Z0-9]+ ([!?] | ('/' ([A-Z] | ([0-9] [!?]))))`). Unrecognized error tokens map to a supported error such as `#NAME?`, while LibreOffice Calc also surfaces internal codes as `Err:nnn`. In scalar contexts, an Empty Cell coerces to `0` (causing division by an empty cell to yield `#DIV/0!`), `""`, or `false`, whereas `NumberSequence` and `LogicalSequence` conversions skip empty cells so `AVERAGE`/`COUNT` ignore blanks; `ISBLANK(ref)` returns `TRUE` only for a genuinely empty cell.

## Matrix evaluation, bracketed references, and null date

Scalar parameters receiving non-scalar references apply implicit row/column intersection (`#N/A`/`#VALUE!` if disjoint) or pick `(0;0)` of an inline array. Matrix mode applies on cells carrying `table:number-matrix-columns-spanned` and `table:number-matrix-rows-spanned` (recorded on the top-left origin cell across evaluated neighbors) or `ForceArray` parameters like `SUMPRODUCT`. Inline array literals delimit columns by `;` and rows by `|`, as in `{1;2;3|4;5;6}` (contrasting with OOXML `{1,2,3;4,5,6}`).

OpenFormula encloses references in square brackets with leading dots before cell locators: same-sheet `[.A1:.B2]`, whole columns/rows `[.A:.C]` / `[.1:.5]`, quoted sheets `['Sheet Name'.A1:.B2]` or `[$'Sheet Name'.$A$1:.$B$2]` (doubling embedded apostrophes as `''`), external RFC 3987 IRIs `['file:///path/book.ods'#Sheet1.A1]` / `['file:///path/book.ods'#$'My Sheet'.A1:.B2]`, and 3D cuboids `[Sheet1.A1:Sheet3.B2]` (requiring sheet locators on both endpoints, spanning tabs inclusively for `SUM`, `AVERAGE`, `COUNT`, `COUNTA`, `MIN`, `MAX`, `PRODUCT`, `STDEV`, and `VAR`). Reference operators are `:` (range), `!` (intersection), and `~` (union/concatenation). `<table:calculation-settings>/<table:null-date @table:date-value>` sets serial zero (e.g. `1904-01-01`), while cells retain explicit ISO `office:date-value`.

## Viewer checklist

- Classify canonical `#` error text inside formula-evaluated `table:table-cell` entries as error values.
- Read `table:number-matrix-rows-spanned` and `table:number-matrix-columns-spanned` from the formula anchor cell.
- Map OpenFormula `!` and `~` operators onto OOXML intersection space and union comma.
- Use explicit ISO `office:date-value` on ODF cells and record `table:null-date` for serial formulas.
