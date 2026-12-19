---
id: "wml/oi29500-document-settings"
title: "WordprocessingML document settings: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:activeWritingStyle","w:alwaysMergeEmptyNamespace","w:attachedTemplate","w:autoFormatOverride","w:bookFoldPrinting","w:bookFoldPrintingSheets","w:bookFoldRevPrinting","w:clickAndTypeStyle","w:consecutiveHyphenLimit","w:decimalSymbol","w:defaultTableStyle","w:defaultTabStop","w:displayHorizontalDrawingGridEvery","w:displayVerticalDrawingGridEvery","w:documentProtection","w:doNotUseMarginsForDrawingGridOrigin","w:drawingGridHorizontalOrigin","w:drawingGridVerticalOrigin","w:hyphenationZone","w:listSeparator","w:noLineBreaksAfter","w:noLineBreaksBefore","w:revisionView","w:saveThroughXslt","w:smartTagType","w:strictFirstAndLastChars","w:summaryLength","w:themeFontLang","w:updateFields","w:view"]
facts: ["wml.oi29500DocumentSettings.activeWritingStyleUnknownLangDropped","wml.oi29500DocumentSettings.alwaysMergeEmptyNamespaceWhenNoSchemas","wml.oi29500DocumentSettings.attachedTemplateRelIdNotVal","wml.oi29500DocumentSettings.autoFormatOverrideDropped","wml.oi29500DocumentSettings.bookFoldPrintingMarginsFlipped","wml.oi29500DocumentSettings.bookFoldPrintingSheetsOmittedWholeBooklet","wml.oi29500DocumentSettings.clickAndTypeStyleMax253","wml.oi29500DocumentSettings.consecutiveHyphenLimitUnsignedShort","wml.oi29500DocumentSettings.decimalSymbolTakenFromLocale","wml.oi29500DocumentSettings.defaultTableStyleTableGridMax253","wml.oi29500DocumentSettings.defaultTabStopShortNonNeg","wml.oi29500DocumentSettings.drawingGridDisplayAxesSwapped","wml.oi29500DocumentSettings.documentProtectionSaltPrependAndEnforcement","wml.oi29500DocumentSettings.documentProtectionSpinCountRange","wml.oi29500DocumentSettings.drawingGridOriginPageCorner","wml.oi29500DocumentSettings.drawingGridOriginAxesSwapped","wml.oi29500DocumentSettings.hyphenationZoneOsLanguageDefault","wml.oi29500DocumentSettings.listSeparatorTakenFromLocale","wml.oi29500DocumentSettings.kinsokuCustomSetsVsStrict","wml.oi29500DocumentSettings.revisionViewMarkupHidesAnnotations","wml.oi29500DocumentSettings.saveThroughXsltSolutionIdPreferred","wml.oi29500DocumentSettings.smartTagTypeNeedsNameAndUri","wml.oi29500DocumentSettings.summaryLengthPercentAndRoundtrip","wml.oi29500DocumentSettings.themeFontLangFromInstallAndKeyboards","wml.oi29500DocumentSettings.updateFieldsNotAlwaysPersisted","wml.oi29500DocumentSettings.viewNormalMayLoadAsPrint"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML document settings

**What a viewer does with it:** apply settings.xml the way Word does: locale-driven field punctuation, swapped drawing-grid axes, book-fold gutters, protection hashing, and the defaults Word uses when elements are missing.

## Template, styles, and view

`attachedTemplate` has no `val` path; the template comes from the relationship id with the attachedTemplate relationship kind. Missing `defaultTableStyle` selects TableGrid. `clickAndTypeStyle` and `defaultTableStyle` names stop at 253 characters. `view` val `normal` may open as `print`. `updateFields` is not always written back.

Grammar settings in `activeWritingStyle` are dropped when `lang` is unknown or `appName` is not MSWord. Empty-namespace custom markup is not treated as an error when no schemas and no namespaced custom markup are present. `autoFormatOverride` is ignored.

## Book fold, hyphenation, and kinsoku

Book-fold layout uses inner right gutters at the fold. Missing `bookFoldPrintingSheets` puts every page in one booklet; its val is a non-negative short. Consecutive hyphen limits are unsigned 16-bit. A missing hyphenation zone is not 360 twips; Word picks an OS-language default.

`strictFirstAndLastChars` replaces custom kinsoku sets on Japanese text. `noLineBreaksAfter` is at most 50 characters; `noLineBreaksBefore` is at most 100.

## Drawing grid and field punctuation

Horizontal and vertical drawing-grid display and origin elements are swapped: the "horizontal" setting spaces vertical lines, and vice versa. When `doNotUseMarginsForDrawingGridOrigin` is present, the grid origin is the page corner. Display counts clamp to 0–127.

`decimalSymbol` and `listSeparator` are ignored; field evaluation takes both characters from the host locale. `defaultTabStop` is a non-negative short.

## Protection and remaining settings

`documentProtection` prepends decoded salt bytes, excludes the first hash from `spinCount`, still enforces when `enforcement` is omitted, and accepts `spinCount` only in 0–10000000.

`revisionView` markup false hides every annotation. `saveThroughXslt` never falls back from `solutionID` to the relationship id. `smartTagType` needs a matching name and namespaceuri. `summaryLength` is 0–100 and often omitted on save. Theme font language defaults come from the install language and keyboards, not from the Theme part.

## Viewer checklist

- Resolve `attachedTemplate` from the relationship id; default new tables to TableGrid.
- Swap drawing-grid display and origin axes; origin at the page corner when margins are skipped.
- Take field radix and list separators from the host locale, not from settings.xml.
- Prepend salt bytes for `documentProtection`; enforce even if `enforcement` is missing.
- Hide all annotations when `revisionView` markup is false; expect `view` normal to become print.
- Let `strictFirstAndLastChars` win over custom kinsoku; ignore `autoFormatOverride` and unmatched `smartTagType`.
