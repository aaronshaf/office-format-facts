---
id: "sml/page-setup-breaks"
title: "OOXML SpreadsheetML Page Setup, Margins, Print Headers, Titles, and Breaks"
format: "OOXML SpreadsheetML"
elements: ["pageSetup","pageMargins","headerFooter","rowBreaks","colBreaks","brk"]
facts: ["sml.pageSetup.orientationOrder","sml.pageSetup.margins","sml.pageSetup.firstPage","sml.headerFooter.sections","sml.pageBreaks.afterIndex","sml.printTitles.repeat","sml.pageSetupBreaks.viewer"]
tests: ["corpus/xlsx/s10-page-setup-breaks.xlsx","corpus/xlsx/alloy-invalid-break-span.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Page Setup, Margins, Print Headers, Titles, and Breaks

**What a viewer does with it:** resolve `pageSetup` orientation/order/first-page flags and inch-based `pageMargins`, split `&L`/`&C`/`&R` header/footer strings (unescaping `&&` and defaulting bare text to center), load `_xlnm.Print_Titles` repeating rows/columns, and apply `brk/@id` as a break AFTER that 1-based row/column.

## Page setup, margins, and headers

`pageSetup` encodes paper size (`1` Letter, `9` A4), orientation (`default`, `portrait`, `landscape`), and `pageOrder` (`downThenOver` vs `overThenDown`), gating `firstPageNumber` behind `useFirstPageNumber`. `pageMargins` declares six inch values (`left`, `right`, `top`, `bottom`, `header`, `footer`). `headerFooter` strings delimit regions with `&L`, `&C`, `&R` and dynamic codes (`&A`, `&P`, `&N`, `&F`, `&D`, `&T`).

## Print titles and break-after coordinates

Workbook `definedName` entries named `_xlnm.Print_Titles` repeat header rows/columns across printed pages. Inside `rowBreaks` and `colBreaks`, each `brk/@id` identifies the row or column immediately BEFORE the page break (`0 <= min <= max`; inverted bounds modeled in [sheet_breaks.als](../formal/alloy/sheet_breaks.als)).

- Shift `brk/@id` by `+1` when aligning with ODF `fo:break-before="page"`.
- Reject or clamp breaks where `min > max`.
- Treat bare `headerFooter` strings without `&L`/`&R` as centered (`&C`).
