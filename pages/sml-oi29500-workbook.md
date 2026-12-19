---
id: "sml/oi29500-workbook"
title: "Workbook-level SpreadsheetML: MS-OI29500 notes for Excel behaviour (Part 1 §18.2)"
format: "Office Open XML SpreadsheetML (workbook part)"
elements: ["workbook","bookViews","workbookView","calcPr","customWorkbookViews","customWorkbookView","definedNames","definedName","externalReferences","externalReference","ext","fileSharing","fileVersion","functionGroups","functionGroup","sheets","sheet","smartTagTypes","smartTagType","webPublishing","workbookPr","workbookProtection"]
facts: ["sml.oi29500Workbook.bookViewsCountAndPrint","sml.oi29500Workbook.calcPrDefaults","sml.oi29500Workbook.calcPrIterationStop","sml.oi29500Workbook.customWorkbookViewLimits","sml.oi29500Workbook.customWorkbookViewStatusbarAndGuid","sml.oi29500Workbook.definedNameFormulaAndReserved","sml.oi29500Workbook.definedNameLimitsAndScope","sml.oi29500Workbook.externalReferencesAndExt","sml.oi29500Workbook.fileSharingUserName","sml.oi29500Workbook.fileSharingReservationHash","sml.oi29500Workbook.fileVersionStringAndNumericFields","sml.oi29500Workbook.functionGroupsCaps","sml.oi29500Workbook.sheetNameAndIdRules","sml.oi29500Workbook.smartTagTypeRequiredAttributes","sml.oi29500Workbook.webPublishingCodePageWithCharset","sml.oi29500Workbook.workbookPrFlagsAndDefaults","sml.oi29500Workbook.workbookProtectionPasswordMeaning","sml.oi29500Workbook.workbookViewBounds"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Workbook-level SpreadsheetML

**What a viewer does with it:** read the workbook part the way Excel does. Apply the numeric caps and defaults that Excel enforces, resolve names and sheets with Excel's uniqueness rules, and treat a few attributes that the standard describes as ignored or reserved as exactly that.

## Views and calculation

A missing `bookViews` loads fine but blocks printing, so synthesize a minimal one before printing. Missing `calcPr` attributes take Excel's defaults: `forceFullCalc` is false and `calcId` is 0. Iterative calculation can stop early once every value moves by less than `iterateDelta`, so `iterateCount` is a ceiling, not a fixed count.

`workbookView` and `customWorkbookView` carry size and index caps. Window dimensions top out at 2147483647, `tabRatio` at 1000, and `activeTab` at 32766. `mergeInterval` is either 0 or between 5 and 1440. Office does not hide the status bar when `showStatusbar` is false or 0. A custom view's `guid` may not be all zeros, and its name is measured after unescaping.

## Defined names

`definedName` bodies follow the name-formula grammar, which is narrower than a general formula. Several attributes that the standard describes (`customMenu`, `description`, `help`, `statusBar`, `shortcutKey`, `xlm`, `vbProcedure`, `functionGroupId`, `function`) are reserved and unused in Excel. Names are limited to 1 through 255 characters, and comments to 255 characters before escaping. Names beginning with `_xl` are restricted to built-ins, which use the `_xlnm` prefix. A sheet-local name, one with `localSheetId` at most 32766, must be unique within its sheet, and a global name must be unique among global names.

## Sheets, files, and protection

Sheet names are at most 31 characters, must be unique regardless of case, and carry `sheetId` values from 1 through 65534. External references are capped at 65534 entries, and an `ext` element may be absent even though the schema implies one.

`fileSharing` and `workbookProtection` both store password hashes. A `userName` is 1 through 54 characters and must accompany any `reservationPassword`. The hash algorithm names are a fixed set. MD2, MD4, MD5, and RIPEMD-128 are weak and should not be used for new hashes. When the structured hash attributes are absent, the legacy reservation attribute holds the workbook hash. `workbookPassword` guards structure and windows, not revisions, and `lockWindows` is saved as false when every sheet view clears `windowProtection`.

`fileVersion` strings are capped at 65535 characters. When `appName` is `xl`, the three build fields are integers no greater than 32767.

## Function groups, smart tags, and publishing

`functionGroups` may hold at most 255 entries in total, counting `builtInGroupCount`. Each `functionGroup` needs a name of at most 32 characters. `smartTagType` requires both `name` and `namespaceUri`, with a 255-character cap on name and a 2083-character cap on namespace and URL. `webPublishing` ignores `characterSet` but still uses `codePage` when both are present.

## Workbook properties

`workbookPr` lists several attributes that Excel does not act on. `allowRefreshQuery` is unsupported, `dateCompatibility` is ignored in favour of a compatibility date base, and `showBorderUnselectedTables` draws nothing. `defaultThemeVersion` defaults to 0. `codeName` is at most 31 characters and follows an identifier pattern. `hidePivotFieldList` reads 1 or true as hidden, which reverses the standard's reading.

## Viewer checklist

- Synthesize `bookViews` before printing, and default `calcPr` to `forceFullCalc="false"` and `calcId="0"`.
- Clamp view geometry, tab ratios, and indices to the caps above, and reject `mergeInterval` values between 1 and 4.
- Key defined names by scope and name, reject `_xl`-prefixed user names, and ignore the reserved name attributes.
- Enforce the 54-character `userName` rule and the 31-character sheet name rule, comparing sheet names case-insensitively.
- Verify hashes with the algorithm the file names, and avoid creating new MD- or RIPEMD-128-based hashes.
- Read `hidePivotFieldList` in Excel's sense, and ignore `characterSet` when `codePage` is present.
