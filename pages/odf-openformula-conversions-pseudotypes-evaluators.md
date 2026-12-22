---
id: "odf/openformula-conversions-pseudotypes-evaluators"
title: "OpenFormula implicit conversions, pseudotypes, and evaluator groups (ODF 1.4 §2.3, §4.11, §6.3)"
format: "ods"
elements: ["Scalar","DateParam","TimeParam","Integer","TextOrNumber","Basis","Criterion","Database","Field","Criteria","NumberSequence","Any","ForceArray"]
facts: ["odf.openformula.conv.scalarIntersectionArray","odf.openformula.conv.numberAndInteger","odf.openformula.conv.numberAndDateSequences","odf.openformula.conv.complexAndLogical","odf.openformula.conv.textDateParamTimeParam","odf.openformula.pseudo.scalarDateTimeIntTextNum","odf.openformula.pseudo.basis","odf.openformula.pseudo.criterion","odf.openformula.pseudo.databaseFieldCriteria","odf.openformula.pseudo.sequencesAndAny","odf.openformula.evaluator.generalConformance","odf.openformula.evaluator.smallGroup","odf.openformula.evaluator.mediumGroup","odf.openformula.evaluator.largeGroup"]
tests: []
written_from: "facts/odf-openformula-conversions-pseudotypes-evaluators.json, paraphrased"
---

# OpenFormula implicit conversions, pseudotypes, and evaluator groups

**What a viewer does with it:** apply OpenFormula's type-conversion operators (§6.3), enforce pseudotype constraints such as `Basis`, `Criterion`, and `Database`/`Criteria` (§4.11), and check capability targets against Small, Medium, and Large evaluator conformance (§2.3).

## Implicit conversion operators (§6.3)

`odf.openformula.conv.scalarIntersectionArray`: mismatches trigger automatic conversion (propagating `Error` inputs; `Any` never fails). Scalar conversion dereferences single cells and applies implied row/column intersection to multi-cell references unless `ForceArray` activates array iteration.

`odf.openformula.conv.numberAndInteger`: `Conversion to Number` maps `FALSE`/`TRUE` to `0`/`1`, maps empty referenced cells to `0` (honoring `precision-as-shown`), and leaves `Text` parsing implementation-defined; `Conversion to Integer` rounds via `INT`, `ROUND`, `TRUNC`, or an implementation-defined rule.

`odf.openformula.conv.numberAndDateSequences`: `NumberSequence` converts scalars to 1-item sequences and extracts only `Number` and `Error` cells from references (skipping empty, `Text`, and distinct `Logical` cells); `NumberSequenceList` adds `ReferenceList` support, and `DateSequence` interprets entries as serial dates.

`odf.openformula.conv.complexAndLogical`: `Complex Number` parses real numbers or `[+-]?Number[+-]Number[ij]` text; `ComplexSequence` keeps `Number`, `Text`, and `Error` cells; `Logical` maps `0`/empty cell to `FALSE` and nonzero to `TRUE` (with `Text` implementation-defined); `LogicalSequence` keeps `Logical` and `Error` cells.

`odf.openformula.conv.textDateParamTimeParam`: `Conversion to Text` formats numbers without whitespace, turns booleans into `"TRUE"`/`"FALSE"`, and turns empty cells into `""`; `DateParam` and `TimeParam` delegate strings to `DATEVALUE` and `TIMEVALUE` (with optional fallback) and map empty cells to `0`.

## Pseudotypes (§4.11)

`odf.openformula.pseudo.scalarDateTimeIntTextNum`: defines `Scalar` (single `Number`, complex, `Logical`, or `Text`), `DateParam`, `TimeParam`, `Integer` (`X = INT(X)`), and `TextOrNumber`.

`odf.openformula.pseudo.basis`: `Basis` (`0`–`4`) pairs day-count procedures `A`–`C` with year-length procedures `D`–`F` (`360`, `Actual/Actual`, `365`), permitting synthetic intermediate dates like February 30.

`odf.openformula.pseudo.criterion`: accepts a single-cell `Reference` (empty = `0`), `Number`, or `Text`; bare `"="` matches empty cells (`"=0"` does not), bare `"<>"` matches non-empty cells, `"<>val"` matches empty cells too, and `@table:search-criteria-must-apply-to-whole-cell` governs text matching.

`odf.openformula.pseudo.databaseFieldCriteria`: `Database` treats row 1 as headers and subsequent rows as records; `Field` selects by header name or 1-based column index (returning `Error` if absent); `Criteria` requires at least 1 column and 2 rows with conjunctive matching per row.

`odf.openformula.pseudo.sequencesAndAny`: five sequence pseudotypes traverse `ReferenceList` in order, 3D cuboids sheet-by-sheet, and cells within a sheet strictly row-major or column-major; `Any` accepts every type including `Error`.

## Evaluator conformance groups (§2.3)

`odf.openformula.evaluator.generalConformance`: evaluators conform to Small, Medium, or Large group, operate in Unicode character space, and may add documented extensions.

`odf.openformula.evaluator.smallGroup`: requires §3.7 limits, core expression syntax, implicit conversions for supported types, all standard operators except `~`, and 110 functions; multi-area references, inline arrays, complex numbers, and `~` are optional.

`odf.openformula.evaluator.mediumGroup`: adds multi-area references, reference union `~`, and 162 functions (272 total) including bond/financial, statistical distributions, `MINVERSE`/`MMULT`/`TRANSPOSE`, and `ROMAN`.

`odf.openformula.evaluator.largeGroup`: adds inline arrays, automatic intersection, external and sheet-local named expressions, complex numbers, array formulas, and 116 functions (388 total) including `IM*`, `BIT*`, `*B`, `DDE`/`HYPERLINK`, and base conversions; `CELL` and `DOLLAR` remain outside Large group.
