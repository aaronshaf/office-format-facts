---
id: "formula/evaluator-semantics"
title: "OOXML & OpenFormula Formula Evaluator Semantics"
format: "OOXML SpreadsheetML / ODF OpenFormula"
elements: ["c/f","c/f/@ca","_xlfn.SINGLE","table:formula","table:calculation-settings/@table:use-wildcards","table:calculation-settings/@table:use-regular-expressions","table:null-date"]
facts: ["formula.eval.implicitIntersection","formula.eval.threeDSheetRefs","formula.eval.structuredTableRefs","formula.eval.scalarVsRangeCoercion","formula.eval.emptyCellDualIdentity","formula.eval.typeComparisonOrdering","formula.eval.wildcardVsRegex","formula.eval.dateSystemAndWeekday","formula.eval.powerZeroZeroAndModSign","formula.eval.ieee754AndZeroSnap","formula.eval.errorPropagationAndShortCircuit","formula.eval.operatorPrecedence","formula.eval.arrayBroadcasting","formula.eval.volatileFunctions","formula.eval.viewerChecklist"]
tests: ["corpus/ods/openformula-eval-and-3d.ods", "corpus/xlsx/openformula-eval-and-3d.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML & OpenFormula Formula Evaluator Semantics

**What a viewer does with it:** display cached `<v>` and stored ODF values for volatile or unsupported formulas, and when evaluating expressions match spreadsheet operator precedence (`-2^2 = 4`), empty-cell dual identity, scalar-vs-range coercion, cross-type ordering, array broadcasting, and OOXML/OpenFormula edge divergences (`POWER(0,0)`, `1900-02-29`, and wildcard vs regex settings).

## References, implicit intersection, and structured tables

Excel 365 marks explicit single-value selection with `@`, serialized in XML as `_xlfn.SINGLE(expr)`. Under legacy OOXML rules and OpenFormula normal-mode scalar arguments, a 1D row or column range intersects the formula cell's column or row to pick one cell, yielding `#VALUE!` when no alignment exists or when a 2D multi-cell range cannot collapse.

3D sheet references span tabs inclusively in workbook tab order (`Sheet1:Sheet3!A1:B5` in OOXML; `[Sheet1.A1:Sheet3.B5]` in OpenFormula). Reordering, inserting, or moving sheets between the boundary tabs changes which cells sequence aggregators (`SUM`, `AVERAGE`, `COUNT`, `COUNTA`, `MIN`, `MAX`, `PRODUCT`, `STDEV`, `VAR`) read, while scalar contexts reject 3D references with `#VALUE!`.

OOXML structured table references take `TableName[Column]` or `TableName[[Specifier],[ColStart]:[ColEnd]]` (omitting `TableName` inside the owning table, with UI `@` abbreviating `#This Row`). Valid item specifiers are `#All`, `#Data`, `#Headers`, `#Totals`, and `#This Row` (plus paired `#Headers,#Data` and `#Data,#Totals`), and literal `'`, `#`, `[`, and `]` characters inside column captions escape with a leading `'`.

## Coercion, empty cells, ordering, and wildcards

Aggregators (`SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`) coerce direct literal or scalar arguments from booleans and numeric text (`SUM("5", TRUE) = 6`), yet skip text cells and booleans inside cell ranges. Arithmetic operators (`+`, `-`, `*`, `/`, `^`, unary `-`/`+`) always coerce single-cell operands (`TRUE` → `1`, `FALSE` → `0`, numeric text → number, other text → `#VALUE!`).

An empty cell adapts to its context (`0` as a number, `""` as text, `FALSE` as a logical value). Comparisons convert an empty cell to the peer operand's type, making `A1=0`, `A1=""`, and `A1=FALSE` all `TRUE` for blank `A1` while `0=""` evaluates to `FALSE`. Across distinct types, values follow the total order `Numbers < Text < Logical` (`FALSE < TRUE`), text comparisons ignore case by default, and any error operand propagates immediately instead of comparing.

OOXML criteria and lookup functions (`COUNTIF`, `SUMIF`, `AVERAGEIF`, `MATCH`, `VLOOKUP`, `HLOOKUP`, `SEARCH`) always use wildcards (`*`, `?`, and `~` escape). ODF OpenFormula lets `table:calculation-settings` switch between wildcards (`table:use-wildcards="true"`), POSIX extended regular expressions (`table:use-regular-expressions="true"`), or literal equality when both flags are false.

## Operators, branching, arrays, and numeric/date edge cases

Operators bind from highest to lowest precedence: `:` (range) > space / `!` (intersection) > `,` / `~` (union) > unary `-`/`+` > `%` > `^` > `*`/`/` > `+`/`-` > `&` > comparisons (`=`, `<>`, `<`, `<=`, `>`, `>=`). Because unary `-` binds tighter than `^`, `-2^2` evaluates to `4` in both OOXML and OpenFormula.

`IF`, `IFERROR`, `IFNA`, `CHOOSE`, `IFS`, and `SWITCH` short-circuit untaken arguments so errors in unchosen branches do not surface, whereas arithmetic and range aggregations propagate the first error encountered. Array operations replicate scalars across `R×C` shapes, broadcast `1×C` row × `R×1` column vectors into `R×C` matrices, and pad unequal multi-element dimensions with `#N/A`.

Both engines compute in IEEE-754 binary64 (~15 decimal digits), though Excel applies a close-to-zero snap on final top-level addition/subtraction cancellation (`=1.1-1.0-0.1` → `0`) while parenthesized subexpressions (`=(1.1-1.0-0.1)`) keep the raw binary64 residual. `MOD(n, d) = n - d * INT(n / d)` gives non-zero remainders the sign of divisor `d` (and `#DIV/0!` for `d = 0`), whereas `POWER(0, 0)` and `0^0` diverge (`#NUM!` in Excel vs `1` in OpenFormula). `WEEKDAY` supports `return_type` `1` (Sun=1..Sat=7), `2` (Mon=1..Sun=7), `3` (Mon=0..Sun=6), and `11..17` (starting Mon..Sun through Sun..Sat); `NETWORKDAYS.INTL` extends `NETWORKDAYS` with weekend codes `1..7` and `11..17` or a 7-character `'0'/'1'` Mon-Sun mask. Because Excel treats serial `60` as nonexistent `1900-02-29`, 1900 serials `1..60` diverge by one day from ODF's Gregorian `1899-12-30` epoch.

Volatile functions (`NOW`, `TODAY`, `RAND`, `RANDBETWEEN`, `OFFSET`, `INDIRECT`, `INFO`, `CELL`) recalculate on every change pass (`f/@ca="1"` in OOXML, `of:==` in ODF); read-only viewers show cached values instead.

## Viewer checklist

- Render cached `<v>` and ODF stored values on open rather than re-evaluating volatile cells (`NOW`, `TODAY`, `RAND`, `RANDBETWEEN`, `OFFSET`, `INDIRECT`, `INFO`, `CELL`).
- Parse unary `-` tighter than `^` (`-2^2 = 4`) and reference operators (`:` > intersect > union) above arithmetic.
- Preserve empty-cell dual identity (`A1=0` and `A1=""` both `TRUE`; `0=""` `FALSE`) and `Numbers < Text < Logical` ordering.
- Coerce numeric text and booleans on direct scalar parameters and arithmetic operators, while skipping them inside range parameters to `SUM`/`AVERAGE`/`MIN`/`MAX`.
- Account for `1900-02-29` serial 60, `POWER(0, 0)` (`#NUM!` vs `1`), and ODF wildcard vs regex flags when converting or evaluating formulas.
