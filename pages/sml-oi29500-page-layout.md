---
id: "sml/oi29500-page-layout"
title: "SpreadsheetML page layout: MS-OI29500 notes for Excel behaviour (Part 1 §18.3.1)"
format: "Office Open XML SpreadsheetML (worksheet page setup)"
elements: ["brk","colBreaks","rowBreaks","drawingHF","headerFooter","evenFooter","evenHeader","oddFooter","oddHeader","firstFooter","firstHeader","pageMargins","pageSetup"]
facts: ["sml.oi29500PageLayout.brkIdAndSpan","sml.oi29500PageLayout.brkFullWidth","sml.oi29500PageLayout.colBreaksCount","sml.oi29500PageLayout.drawingHFIgnored","sml.oi29500PageLayout.headerFooterFallbackAndLength","sml.oi29500PageLayout.headerFooterFormatCodes","sml.oi29500PageLayout.headerFooterSectionMarkers","sml.oi29500PageLayout.pageMarginsRange","sml.oi29500PageLayout.worksheetPageSetupNumeric","sml.oi29500PageLayout.worksheetFirstPageNumber","sml.oi29500PageLayout.paperSizeCatalog","sml.oi29500PageLayout.paperSizeVsCustomDimensions","sml.oi29500PageLayout.chartSheetPageSetupNumeric","sml.oi29500PageLayout.rowBreaksCount"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML page layout

**What a viewer does with it:** lay out printed pages the way Excel does. Treat every `brk` as sheet-wide, parse header and footer codes with Excel's token set, clamp margins and setup numbers to Excel's ranges, and honor `paperSize` even when custom width and height are also present.

## Page breaks

A `brk` `id` and `max` run from 1 through 1048576; Excel does not default either to 0. `min` is also capped at 1048576. Those span attributes are then discarded: Excel draws the break across the whole row or column band. Vertical `colBreaks` allow `count` and `manualBreakCount` at most 1023. Horizontal `rowBreaks` are tighter: both counts must stay strictly below 1023.

## Headers, footers, and drawings

The odd header or footer is used for even pages only when `headerFooter/@differentOddEven` is false, not merely because the even element is absent. Even, odd, and first header and footer strings are at most 255 characters; `firstFooter` is measured after escapes are expanded. `xml:space` is honored on these elements. `drawingHF` is skipped.

Header and footer text splits on `&L`, `&C`, and `&R`. If the same marker appears more than once, those fragments are concatenated in document order. Field codes include `&P` (page), `&N` (count, with an optional plus or minus digit suffix), `&D`, `&T`, `&G`, `&Z`, `&F`, and `&A`. Style codes `&S`, `&U`, `&E`, `&B`, and `&I` toggle on then off; `&X` and `&Y` do the same, but only the earlier of superscript and subscript stays on. A quoted name and style after an ampersand selects the font (a hyphen name means none); size is an ampersand plus one to three point digits. `&&` is a literal ampersand, and an unrecognized ampersand token is dropped.

## Margins and page setup

All six `pageMargins` values (`left`, `right`, `top`, `bottom`, `header`, `footer`) sit in the half-open range from 0 up to but not including 49.

On a worksheet, `scale` is 10 through 400, or 0 for automatic. `horizontalDpi` and `verticalDpi` are at least 1. `copies` is 1 through 32767. `fitToWidth` and `fitToHeight` are each at most 32767. `firstPageNumber` is at most 32767 when positive; negative starting pages use unsigned wrap of -1 through -32767. On a chart sheet, `firstPageNumber` is at most 65534, `copies` is 1 through 32767, and both DPI values are at least 1.

## Paper size

`paperSize` codes 1 through 118 name stock sizes (1 is US Letter, 9 is A4, plus envelopes, ISO/JIS, Japanese, and PRC families, including rotated forms). Codes from 118 up to but not including 256 are reserved. 256 and above are printer-defined; a chart sheet also treats 0 as custom. The implied default depends on locale and the active printer. A worksheet `paperSize` is at most 2147483647. When `paperWidth` or `paperHeight` is also present, Excel still uses `paperSize` and discards the custom dimensions, on both worksheets and chart sheets.

## Viewer checklist

- Treat every `brk` as sheet-wide, keep `id`/`max` in 1 through 1048576, and apply the 1023 versus strictly-below-1023 caps on column versus row break lists.
- Fall back from even to odd headers only when `differentOddEven` is false, and cap each string at 255 characters.
- Parse `&L`/`&C`/`&R` with concatenation on repeats, and honor the field, toggle, and font codes above.
- Clamp margins to `[0, 49)`, treat scale 0 as auto, and keep copies and fit axes within 32767.
- Prefer `paperSize` over `paperWidth`/`paperHeight`, and skip `drawingHF`.
