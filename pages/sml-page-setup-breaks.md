---
id: "sml/page-setup-breaks"
title: "OOXML SpreadsheetML Page Setup, Margins, Print Headers, Titles, and Breaks"
format: "OOXML SpreadsheetML"
elements: ["sheetPr","pageSetUpPr","pageSetup","pageMargins","printOptions","headerFooter","rowBreaks","colBreaks","brk","definedName"]
facts: ["sml.pageSetup.orientationOrder","sml.pageSetup.margins","sml.pageSetup.firstPage","sml.headerFooter.sections","sml.pageBreaks.afterIndex","sml.printTitles.repeat","sml.pageSetup.scaleAndFit","sml.pageSetup.paperCommentsErrors","sml.pageSetup.printOptions","sml.pageBreaks.containersAndFlags","sml.headerFooter.variantsAndCodes","sml.printArea.definedNames","sml.pageSetupBreaks.viewer"]
tests: ["corpus/xlsx/s10-page-setup-breaks.xlsx","corpus/xlsx/alloy-invalid-break-span.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Page Setup, Margins, Print Headers, Titles, and Breaks

**What a viewer does with it:** resolve `pageSetup` paper/orientation/order/scaling/error/comment settings, six inch-based `pageMargins`, `printOptions` flags, odd/even/first `headerFooter` sections (`&L`/`&C`/`&R` + field and format codes), `_xlnm.Print_Area`/`_xlnm.Print_Titles` scoped by `localSheetId`, and `brk/@id` break-after boundaries.

## Page setup, scaling, margins, and print options

`pageSetup` encodes `orientation` (`default`, `portrait`, `landscape`), `pageOrder` (`downThenOver` default, `overThenDown`), `paperSize` (default `1` Letter `8.5x11 in`, `5` Legal `8.5x14 in`, `8` A3 `297x420 mm`, `9` A4 `210x297 mm`, `11` A5 `148x210 mm`), and explicit universal `@paperWidth`/`@paperHeight` (e.g. `'210mm'`) which override `paperSize` lookup. Defaults include `cellComments="none"` (vs `asDisplayed`, `atEnd`), `errors="displayed"` (vs `blank`, `dash`, `NA`), `blackAndWhite=false`, `draft=false`, `horizontalDpi=600`, `verticalDpi=600`, `copies=1`, `useFirstPageNumber=false`, and `firstPageNumber=1` (applied only when `useFirstPageNumber` is true).

When `sheetPr/pageSetUpPr/@fitToPage` is `false` (default), `pageSetup/@scale` (`100` default, bounded `10..400`) applies; when `fitToPage="1"`, `fitToWidth` and `fitToHeight` (default `1`) apply, with `0` on either axis leaving that direction unconstrained. `pageMargins` requires six inch values (`left`, `right`, `top`, `bottom`, `header`, `footer`). `worksheet/printOptions` defaults `gridLines`, `headings`, `horizontalCentered`, and `verticalCentered` to `false` and `gridLinesSet` to `true`, printing gridlines only when both `gridLines` and `gridLinesSet` are true.

## Headers, footers, print names, and page breaks

`headerFooter` defaults `differentOddEven` and `differentFirst` to `false` and `scaleWithDoc` and `alignWithMargins` to `true`, hosting `oddHeader`, `oddFooter`, `evenHeader`, `evenFooter`, `firstHeader`, and `firstFooter`. Text strings use `&L`, `&C` (initial default), and `&R` sections, field codes (`&P` page, `&N` count, `&A` sheet, `&F` file, `&D` date, `&T` time, `&Z` directory, `&G` image via `drawingHF`/`legacyDrawingHF`, `&&` literal `&`), and formatting (`&"Font,Style"`, `&<nn>`, `&K<RRGGBB>`, `&B`, `&I`, `&U`, `&E`, `&S`, `&X`, `&Y`).

Workbook `definedNames/definedName` entries `_xlnm.Print_Area` (single or comma-separated areas) and `_xlnm.Print_Titles` (`'Sheet1'!$1:$2`, `'Sheet1'!$A:$B`, or both comma-joined) scope via 0-based `@localSheetId` (ignoring `#REF!` ranges). `rowBreaks` and `colBreaks` default `count` and `manualBreakCount` to `0`, containing `brk` elements (`id`, `min`, `max` defaulting to `0`, `man`/`pt` defaulting to `false`): `brk/@id` is the 1-based row/column immediately BEFORE the page break, `man="1"` marks user breaks vs `pt="1"` PivotTable breaks, and `0 <= min <= max` bounds 0-based orthogonal coordinates (up to `16383` columns / `1048575` rows; invalid spans modeled in [sheet_breaks.als](../formal/alloy/sheet_breaks.als)).

## Viewer checklist

- Interpret `rowBreaks/brk/@id` and `colBreaks/brk/@id` as break-after 1-based indices matching ODF break-before `id + 1`.
- Split `oddHeader`/`oddFooter` text across `&L`, `&C` (initial default), and `&R` while unescaping `&&` to literal `&`.
- Honor `useFirstPageNumber` before reading `firstPageNumber`, and check `_xlnm.Print_Titles` for repeating headers.
