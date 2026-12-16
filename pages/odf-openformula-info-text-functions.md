---
id: "odf/openformula-info-text-functions"
title: "OpenFormula information and text functions (ODF 1.4 §6.13 and §6.20)"
format: "ods"
elements: ["CELL","FORMULA","INFO","ISBLANK","COUNTBLANK","COUNTA","ERROR.TYPE","ISERR","ISERROR","ISNA","NA","ISLOGICAL","ISNUMBER","ISTEXT","ISNONTEXT","TYPE","ISREF","ISEVEN","ISODD","N","T","VALUE","NUMBERVALUE","LEFT","RIGHT","MID","LEN","CONCATENATE","REPLACE","SUBSTITUTE","REPT","FIND","SEARCH","EXACT","CHAR","CODE","UNICHAR","UNICODE","LOWER","UPPER","PROPER","CLEAN","TRIM","ASC","JIS","BASE","DOLLAR","FIXED","TEXT","SHEET","SHEETS","ISFORMULA"]
facts: ["odf.of.infotext.cellInfoCatalog","odf.of.infotext.cellFormatCodes","odf.of.infotext.formulaSheetInspection","odf.of.infotext.environmentInfo","odf.of.infotext.errorTrapPredicates","odf.of.infotext.typeTestPredicates","odf.of.infotext.blankCellTests","odf.of.infotext.typeCodeAndRefPredicate","odf.of.infotext.parityPredicates","odf.of.infotext.coercionN","odf.of.infotext.textToNumberParsing","odf.of.infotext.sliceLeftRightMidLen","odf.of.infotext.replaceSubstituteRepeat","odf.of.infotext.findSearchExact","odf.of.infotext.codepointMapping","odf.of.infotext.caseCleanupWhitespace","odf.of.infotext.fullHalfWidthMapping","odf.of.infotext.baseDollarFixedText","odf.of.infotext.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenFormula information and text functions

**What a viewer does with it:** evaluate the §6.13 information functions (cell inspection, error traps, type predicates, blank counting, coercion, parsing) and the §6.20 text functions (slicing, search, replacement, code points, case and whitespace cleanup, width mapping, formatting) so that formula results in an ODS spreadsheet match what the specification defines, including where it leaves behavior to the implementation.

## Cell and sheet inspection (§6.13.3, §6.13.12, §6.13.13, §6.13.18, §6.13.31, §6.13.32)

`odf.of.infotext.cellInfoCatalog`: `CELL` returns position, width, protection, parenthesis, color, and content information through named info types. `TYPE` info returns `b`, `l`, or `v`; `PREFIX` returns one alignment character; ranges resolve to their top-left cell and an omitted reference means the current cell.

`odf.of.infotext.cellFormatCodes`: the `FORMAT` info type encodes a format class (`,`, `F`, `C`, `S`, `P`, `G`, and date-time codes `D1` through `D9`), a decimal count written as a trailing digit, and suffixes for negative color and parentheses. Viewers reproduce the display rules from that code.

`odf.of.infotext.formulaSheetInspection`: `FORMULA` returns formula text in an implementation-defined syntax. `ISFORMULA` is true for any formula-driven cell even if the formula computes a constant. `SHEET` numbers sheets from 1 including hidden ones, and `SHEETS` counts them.

`odf.of.infotext.environmentInfo`: `INFO` answers a fixed set of categories (directory, memory figures, file count, OS version and type, origin, recalculation mode, release, total memory). Evaluators may add more.

## Error and type predicates (§6.13.11, §6.13.15, §6.13.16, §6.13.19–§6.13.25, §6.13.33)

`odf.of.infotext.errorTrapPredicates`: `ISERROR` matches all errors including `#N/A`; `ISERR` matches all errors except `#N/A`; `ISNA` matches only `#N/A`. `NA()` takes no arguments. `ERROR.TYPE` gives 7 for `#N/A` and is itself an error when its input is not an error.

`odf.of.infotext.typeTestPredicates`: `ISLOGICAL`, `ISNUMBER`, `ISTEXT`, and `ISNONTEXT` check the value's type. Evaluators without a distinct logical type let `ISLOGICAL` mirror `ISNUMBER`. An empty cell is non-text but not text.

`odf.of.infotext.blankCellTests`: `ISBLANK` is true only for a truly empty cell; the empty string is not blank. `COUNTBLANK` treats numeric zero as non-blank and leaves the empty-string case to the implementation. `COUNTA` counts errors and empty-string results.

`odf.of.infotext.typeCodeAndRefPredicate`: `TYPE` returns 1 for numbers, 2 for text, 4 for logical, 16 for errors, and 64 for arrays; references are dereferenced first. Code 4 should not be relied on for portable files. `ISREF` tests whether an argument is a reference without dereferencing it.

`odf.of.infotext.parityPredicates`: `ISEVEN` and `ISODD` truncate toward zero before checking the remainder modulo 2. Logical input is implementation-defined.

## Coercion and parsing (§6.13.26, §6.13.28, §6.13.34, §6.20.22)

`odf.of.infotext.coercionN`: `N` converts logical values to 1 or 0 and passes numbers through; `T` returns text or the empty string, and never converts a number to digits.

`odf.of.infotext.textToNumberParsing`: `VALUE` accepts plain signed numbers with optional exponent and percent in any locale, and additionally accepts en_US-style currency signs and grouping; date and time text yields a serial. `NUMBERVALUE` normalizes locale-specific separators, whitespace, and percent signs before parsing a float; anything else is an error.

## Substring and search (§6.20.8, §6.20.9, §6.20.12, §6.20.13, §6.20.15, §6.20.19, §6.20.20)

`odf.of.infotext.sliceLeftRightMidLen`: `LEFT` and `RIGHT` take the integer part of the length (default 1); `MID` needs a start of at least 1; `LEFT(T; n)` equals `MID(T; 1; n)`. `LEN` counts characters, not bytes. `CONCATENATE` matches the `&` operator. Results can depend on Unicode normalization.

`odf.of.infotext.replaceSubstituteRepeat`: `REPLACE` clamps start and count to the text and is equivalent to a `LEFT`, new text, `MID` join. `SUBSTITUTE` replaces all matches or only the nth from the left, and an empty search string leaves the input unchanged. `REPT` rejects negative counts.

`odf.of.infotext.findSearchExact`: `FIND` is a case-sensitive literal search, `SEARCH` is case-insensitive with host-dependent wildcard behavior, and both return a 1-based position or an error. `EXACT` is the case-sensitive equality test.

## Code points and text cleanup (§6.20.2–§6.20.5, §6.20.11, §6.20.14, §6.20.16, §6.20.24, §6.20.25–§6.20.27)

`odf.of.infotext.codepointMapping`: `UNICHAR` and `UNICODE` are the portable pair and round-trip for graphic, format, and control code points. `CHAR` and `CODE` are a legacy 8-bit pair; above 127 their meaning depends on the code page.

`odf.of.infotext.caseCleanupWhitespace`: `LOWER` and `UPPER` use Unicode default case mapping, with locale caveats for dotted and dotless I. `PROPER` capitalizes the first letter of each word. `CLEAN` removes control and unassigned characters. `TRIM` strips TAB, LF, CR, and SPACE from the ends and collapses interior runs to one space.

`odf.of.infotext.fullHalfWidthMapping`: `ASC` narrows full-width ASCII and katakana; `JIS` widens half-width forms. Some katakana expand to two code points, so offsets change across the conversion.

## Numeric text formatting (§6.19.3, §6.20.7, §6.20.10, §6.20.23)

`odf.of.infotext.baseDollarFixedText`: `BASE` writes a non-negative integer in radix 2 through 36, padding to a minimum length. Note that BASE is defined in the number-conversion section (§6.19.3), not in the text section. `DOLLAR` and `FIXED` format with locale rules and a decimal count (`FIXED` defaults to 2 and can omit group separators). `TEXT` uses an implementation-defined format code.

## Viewer checklist

`odf.of.infotext.viewerChecklist` (inferred): trap errors with the right predicate before any propagating function; choose type predicates before using TYPE codes; resolve references with `ISREF` before dereferencing; use `ISBLANK` or `COUNTBLANK` policy for emptiness; search and slice by characters; normalize case and whitespace before comparison; and recheck positions after width conversion.
