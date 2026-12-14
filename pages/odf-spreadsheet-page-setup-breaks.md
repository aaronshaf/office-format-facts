---
id: "odf/spreadsheet-page-setup-breaks"
title: "ODF Calc Page Layouts, Header Regions, Repeating Headers, and Manual Breaks"
format: "ODF Calc"
elements: ["style:page-layout-properties","style:header","style:region-left","table:table-header-rows","style:table-row-properties"]
facts: ["odf.calc.pageLayout","odf.calc.pageMargins","odf.calc.headerFooterRegions","odf.calc.manualBreaks","odf.calc.repeatHeaderRows","odf.calcPageSetupBreaks.viewer"]
tests: ["corpus/ods/s10-page-setup-breaks.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc Page Layouts, Header Regions, Repeating Headers, and Manual Breaks

**What a viewer does with it:** follow `table:table/@table:style-name` → `style:master-page-name` → `style:page-layout` for orientation, `ttb`/`ltr` order, physical margins, and structured `style:region-left/center/right` headers; treat `table:table-header-rows` as repeating print titles and `fo:break-before="page"` as a break BEFORE that row or column.

## Page layout and structured print banners

Calc separates print geometry (`fo:page-width`, `fo:page-height`, `fo:margin-*`, `style:print-orientation`, `style:print-page-order`) inside `style:page-layout` from `style:master-page` headers/footers composed of explicit `style:region-left`, `style:region-center`, and `style:region-right` containers holding fields like `text:sheet-name`, `text:page-number`, and `text:page-count`.

## Repeating title containers and break-before styles

Repeating print headers wrap rows in `table:table-header-rows` (or columns in `table:table-header-columns`), while manual page breaks place `fo:break-before="page"` on the automatic style of the first row or column following the break.

- Map `style:print-page-order` tokens `ttb`/`ltr` to `downThenOver`/`overThenDown`.
- Subtract `1` from 1-based break-before row `N >= 2` when converting to OOXML break-after indices.
- Walk `table:table-header-rows` before body rows when paginating tables.
