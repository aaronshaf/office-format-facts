---
id: "sml/xlsx-formula-grammar-functions"
title: "SpreadsheetML formula grammar, context restrictions, and future functions (MS-XLSX §2.2.1–§2.2.3)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["f","ref","sqref","ext","formula","formula1","formula2","cfRule","cfvo","dataValidation","definedName","externalDefinedName","cacheField","calculatedItem","sparklineGroup","sparkline","xm:f","xm:sqref","table","tableColumn"]
facts: ["sml.xlsxFormula.extensibilityRefAdjust","sml.xlsxFormula.grammarEntry","sml.xlsxFormula.constantsArraysErrors","sml.xlsxFormula.operatorSet","sml.xlsxFormula.cellReferenceForms","sml.xlsxFormula.sheetPrefixesAndSpans","sml.xlsxFormula.structuredReferences","sml.xlsxFormula.nameRules","sml.xlsxFormula.letLambdaParameters","sml.xlsxFormula.futurePrefixesAndAbsentOperators","sml.xlsxFormula.futureFunctionCatalog","sml.xlsxFormula.cellContext","sml.xlsxFormula.conditionalFormatContext","sml.xlsxFormula.dataValidationContext","sml.xlsxFormula.externalAndDefinedNameContexts","sml.xlsxFormula.pivotFieldAndItemContexts","sml.xlsxFormula.sparklineContext","sml.xlsxFormula.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML formula grammar, context restrictions, and future functions

**What a viewer does with it:** tokenize formula text with the constant, reference, and prefix rules, check the formula's context before accepting it, and keep future-function prefixes intact on round trip. Use the context table to reject tokens that a given host does not allow, such as a union inside a data validation bound.

This page covers the formula layer that sits under the cell, conditional format, validation, name, pivot, and sparkline parts. It records what the grammar says and where it stops. It does not supply operator precedence, spill, or dot-access semantics, which this grammar revision leaves out.

## Extensibility of references

`sml.xlsxFormula.extensibilityRefAdjust`: the global `f`, `ref`, and `sqref` elements nested in an `ext` block are cell references that move with the sheet. A reader that does not understand the `ext` still has to shift them when rows or columns are inserted or deleted. Keep unknown `ext` payloads verbatim if they carry these elements.

## Grammar entry

`sml.xlsxFormula.grammarEntry`: a formula is either an expression or the solo worksheet-only `PY` call. Expressions come in two flavors, a general one and a reference-only one used where ranges, unions, and intersections are legal. An argument list takes one to 254 arguments, and empty slots are allowed.

Function names fall into four groups: predefined names, `_xlfn.` future names, `_xlfn._xlws.` worksheet-only names, and user-defined names. The grammar does not say how a viewer should evaluate them; it only says which spellings parse.

## Constants, arrays, and error literals

`sml.xlsxFormula.constantsArraysErrors` covers the literal forms:

- `TRUE` and `FALSE`.
- Numbers with an optional leading minus, an optional fraction, and an optional `E` exponent with sign.
- Strings in double quotes, where a doubled quote stands for one quote.
- Error literals `#REF!`, `#DIV/0!`, `#N/A`, `#NAME?`, `#NULL!`, `#NUM!`, `#VALUE!`, and `#GETTING_DATA`.

Array constants are braced. Commas separate columns and semicolons separate rows. Elements must be constants, and every row must have the same width. Nested arrays and references inside an array are rejected.

## Operators

`sml.xlsxFormula.operatorSet` lists the operator set. Value operators are `^ * / + - & = <> < <= > >=`, prefix `+` and `-`, and postfix `%`. Reference operators are range `:`, union (comma), and intersection (space).

Inside an argument list the comma is the separator, so the union operator is not available there. Only range and intersection remain. The grammar is unordered and has no precedence table, so a reader must take precedence from another source.

## Cell references and sheet prefixes

`sml.xlsxFormula.cellReferenceForms` gives the A1 shape. Columns are one or two letters, or three letters that stop at `XFD`. Rows run from 1 to 1,048,576. Either part can carry a `$`. Accepted forms are a single cell, a rectangular area, a column span, and a row span. R1C1 productions are defined with the same bounds, but they are excluded from name forms.

`sml.xlsxFormula.sheetPrefixesAndSpans` covers the prefixes around a reference:

- A bracketed workbook index, such as `[1]`, for external books.
- A sheet name, quoted with apostrophes when it contains special characters. An apostrophe inside the name is doubled.
- A three-dimensional span `First:Last!A1`, which covers consecutive sheets. Expanding it needs the sheet order.
- A bang reference, which is a reference with no sheet name.
- `#REF!` in place of a reference when the target is gone.

## Structured references

`sml.xlsxFormula.structuredReferences`: the table name is optional. If it is omitted, the formula must sit in a table and that table's name is used. The name must equal the table's `displayName`. Selectors are the keywords `[#All]`, `[#Data]`, `[#Headers]`, `[#Totals]`, and `[#This Row]`, two combined lists (`[#Headers],[#Data]` and `[#Data],[#Totals]`), a column range such as `[a]:[b]`, a single bracketed column name, or `[]`.

## Names

`sml.xlsxFormula.nameRules`: a name starts with an underscore, a backslash, a letter, or a non-ASCII base character. It may continue with those plus digits, period, and question mark. Names that read as `TRUE` or `FALSE`, as cell addresses, as function names, as command names, or as R1C1 references are not allowed.

## LET and LAMBDA parameters

`sml.xlsxFormula.letLambdaParameters`: `LET` takes one to 126 name-and-value pairs followed by one final expression. `LAMBDA` takes up to 252 parameter names followed by a body. Parameter names carry the `_xlpm.` prefix, and `LAMBDA` also accepts `xlop.`. A viewer should bind these tokens to the call and not resolve them as workbook defined names.

## Future prefixes and what is missing

`sml.xlsxFormula.futurePrefixesAndAbsentOperators`:

- `_xlfn.` marks a function added after the base set.
- `_xlfn._xlws.` marks the three worksheet-only functions, `FILTER`, `PY`, and `SORT`.
- `_xlpm.` marks binding names. It is not a function prefix.
- `xlop.` is an alternate `LAMBDA` parameter prefix.

`_xludf.` and `_xleta.` do not appear in this revision, and the grammar does not define the spill operator, implicit intersection, or rich-value dot access. Those forms belong to the modern extensions material, and this page does not restate them. The absence describes this grammar revision only.

`sml.xlsxFormula.futureFunctionCatalog`: the future-function table has 149 `_xlfn.` entries and the 3 `_xlfn._xlws.` entries. Four rows (`WORKDAY.INTL`, `NETWORKDAYS.INTL`, `ECMA.CEILING`, `ISO.CEILING`) appear without the prefix in the table, so check stored forms against sample files before relying on them. The list is roughly alphabetical and does not group names by Excel release year. Any year mapping has to come from another source.

## Context restrictions

Each place a formula can appear narrows the grammar. The full grammar applies except where listed.

| Fact | Context | Main restriction |
|------|---------|------------------|
| `sml.xlsxFormula.cellContext` | cell `f`, table `calculatedColumnFormula`, `totalsRowFormula` | no bang reference or bang name |
| `sml.xlsxFormula.conditionalFormatContext` | `cfvo/@val`, `cfRule/formula` | no union, intersection, range, bang forms, array constants, external cell references, `PY`/`LAMBDA` parameters, or structured references |
| `sml.xlsxFormula.dataValidationContext` | `formula1`, `formula2` | no union, intersection, range, bang forms, array constants, 3D spans, `PY`/`LAMBDA` parameters, or structured references |
| `sml.xlsxFormula.externalAndDefinedNameContexts` | external `refersTo`; defined-name and revision-name formulas | external names need an explicit book index and one of three forms; defined names allow macro and command calls but reject `PY` parameters and sheetless local references |
| `sml.xlsxFormula.pivotFieldAndItemContexts` | cache-field `formula`, calculated-item `formula` | adds pivot field or item tokens; rejects range-style infixes, array constants, `GETPIVOTDATA`, the database functions, `INDEX`, `RAND`, `NOW`, `AREAS`, `ROWS`, `COLUMNS`, `OFFSET`, `CELL`, `INFO`, `TODAY`, `PY`, `LAMBDA`, and `RANDBETWEEN` |
| `sml.xlsxFormula.sparklineContext` | sparkline group and sparkline `xm:f`, `xm:sqref` | a single-sheet area must be one row or one column; each sparkline location is exactly one cell |

Pivot tokens include a bare field name or an apostrophe-quoted field name, and a calculated item uses space-separated item tokens, each optionally carrying a bracketed value. The words `All` and `Blank` are reserved in that position.

## Viewer checklist

`sml.xlsxFormula.viewerChecklist`:

- Tokenize with the constant, array, reference, and prefix rules before evaluating.
- Keep the reference-only branch separate so comma union is not applied inside argument lists.
- Preserve `_xlfn.`, `_xlfn._xlws.`, and `_xlpm.` on round trip.
- Check the context of each formula before accepting its tokens.
- Resolve structured references by table `displayName`, and reject unknown table names.
- Do not infer spill, implicit intersection, or dot access from this grammar revision.

## Relation to other pages

The modern extensions page covers the dynamic array spill metadata, the `_xlfn` prefix usage in practice, and the newer error types, and the formulas-errors-arrays page covers error tokens and array formula storage. This page adds the grammar productions, the per-context restrictions, and the future-function table.
