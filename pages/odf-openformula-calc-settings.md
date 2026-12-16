---
id: "odf/openformula-calc-settings"
title: "ODF OpenFormula Calculation Settings: Case, Criteria, Epochs, Iteration, and Hidden-Row Rules"
format: "odf"
elements: ["office:spreadsheet","table:calculation-settings","table:null-date","table:iteration","table:formula"]
facts: ["odf.ofcalc.settingsContainer","odf.ofcalc.caseSensitive","odf.ofcalc.precisionAsShown","odf.ofcalc.wholeCellCriteria","odf.ofcalc.regexVsWildcards","odf.ofcalc.automaticFindLabels","odf.ofcalc.nullDateEpochs","odf.ofcalc.nullYearPivot","odf.ofcalc.iterationSettings","odf.ofcalc.conformanceGroups","odf.ofcalc.formulaPrefixAndAddressForms","odf.ofcalc.numberLogicalTypes","odf.ofcalc.subtotalAggregateHidden","odf.ofcalc.viewerChecklist"]
written_from: "facts only (no spec text in writer context)"
---

# ODF OpenFormula Calculation Settings

**What a viewer does with it:** read the workbook-wide calculation flags before evaluating any formula, apply them to every sheet, and keep the ODF defaults separate from the Excel-style behaviour a converter may need to reproduce. Several defaults and function-level effects are marked as unverified, so confirm them before depending on them.

## Where the settings live

Workbook-wide calculation flags are held in one `table:calculation-settings` element under `office:spreadsheet`, typically written before the sheets. Every sheet is evaluated under the same settings. Nested children carry the null-date epoch, the null-year pivot, and the iteration controls.

## Text comparison and criteria

`table:case-sensitive` defaults to true in ODF, which differs from the case-insensitive comparison that spreadsheet products use for lookups and criteria. A converter importing an Excel-origin workbook should write false explicitly rather than inherit the ODF default.

`table:precision-as-shown` defaults to false. When true, each operand is rounded to the precision implied by its displayed format before downstream formulas use it. Stored full-precision cell values are not rewritten.

`table:search-criteria-must-apply-to-whole-cell` defaults to true, so a criterion matches only the whole cell content. Setting it to false allows partial matches. The attribute name uses the singular "cell". The list of functions it affects is taken from planning notes and has not been checked against spec text.

`table:use-regular-expressions` and `table:use-wildcards` select how criteria strings are read. The planning-note defaults are regular expressions on and wildcards off. Treat the two as mutually exclusive: with regular expressions on, wildcard characters carry no special meaning, and the reverse. The regular-expression default is not yet confirmed.

`table:automatic-find-labels` lets a lookup name a row or column by its header label rather than by coordinates. Its default and resolution order are open items.

## Dates and years

`table:null-date` sets serial zero for date arithmetic. The ODF default is `1899-12-30`, which absorbs the phantom leap day of the Excel 1900 system so that later serials line up. The Mac 1904 epoch is `1904-01-01`. The `1900-01-01` value appearing in planning notes is not confirmed as a standard epoch.

The null-year setting covers two-digit years. The planning-note default pivot is 1930, with two-digit years read within 1930 through 2029. The carrier of this setting, attribute or child element, is unverified.

## Iteration

`table:iteration` enables iterative calculation for circular references. Planning notes give a step count default of 100 and a maximum-difference default of 0.001. Iteration stops when the steps are used up or when successive values change by less than the maximum difference. The stop rule is a summary and not checked against spec text.

## Formula syntax, types, and hidden rows

Formulas carry the `of:` prefix. Range endpoints use the leading-dot locator form established elsewhere in the OpenFormula references, for example `[.A1:.B2]` and `['Sheet 1'.A1:.B2]`. Planning-note shorthand that omits the dot on the second endpoint is not used here because it conflicts with that form.

Number and Logical are distinct types. A Logical operand in arithmetic converts to 0 or 1, while aggregate functions over references count only Number cells. A text argument that parses as a number is coerced when passed directly to a numeric function. The result of `SUM` over an inline string literal is not confirmed.

`SUBTOTAL` codes 1 to 11 include rows hidden by the user. Codes 101 to 111 exclude hidden rows and rows hidden by a filter. Results of nested `SUBTOTAL` calls inside the referenced range are excluded from the outer result. The 101-to-111 range and the nested exclusion are from planning notes and not checked against spec text. `AGGREGATE`-style option masks are an extension whose exact behaviour is not confirmed here.

## Conformance

Functions are grouped under named conformance tiers. Planning notes name Small, Medium, Large, and Extended. This page does not reproduce group membership, and an implementation must check each group against the standard before claiming conformance.

## Viewer checklist

- Read `table:calculation-settings` before evaluating any formula, and apply its flags to every sheet.
- Set case comparison explicitly when importing Excel-origin content rather than inheriting the ODF default.
- Use the calculation epoch from the settings for serial dates, and do not assume `1899-12-30`.
- Do not enable wildcard and regular-expression handling at the same time.
- Apply precision-as-shown rounding to formula operands only, never to stored cell values.
