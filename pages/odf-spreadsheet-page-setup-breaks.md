---
id: "odf/spreadsheet-page-setup-breaks"
title: "ODF Calc Page Layouts, Header Regions, Repeating Headers, and Manual Breaks"
format: "ODF Calc"
elements: ["style:page-layout-properties","style:master-page","style:header","style:footer","style:region-left","table:table-header-rows","table:table-header-columns","style:table-row-properties"]
facts: ["odf.calc.pageLayout","odf.calc.pageMargins","odf.calc.headerFooterRegions","odf.calc.manualBreaks","odf.calc.repeatHeaderRows","odf.calc.pageScalingModes","odf.calc.centeringAndFirstPage","odf.calc.printComponentFlags","odf.calc.breakBeforeAfter","odf.calc.headerFooterVariantsAndDisplay","odf.calc.tablePrintRanges","odf.calcPageSetupBreaks.viewer"]
tests: ["corpus/ods/s10-page-setup-breaks.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc Page Layouts, Header Regions, Repeating Headers, and Manual Breaks

**What a viewer does with it:** follow `table:table/@table:style-name` → `style:master-page-name` → `style:page-layout-name` for dimensions, orientation, `ttb`/`ltr` order, scaling, centering, and print layer flags; inspect `style:header*`/`style:footer*` regions; treat `table:table-header-rows`/`columns` as repeating titles; and map `fo:break-before`/`fo:break-after` to OOXML breaks.

## Print range chain, page layout, scaling, and print layers

On `table:table`, `@table:print` defaults to `true` and `@table:print-ranges` holds a whitespace-separated list of ranges (e.g. `'Sheet1.A1:Sheet1.G30 Sheet1.A40:Sheet1.G60'`). The worksheet's `@table:style-name` resolves a table-family style whose `@style:master-page-name` binds a `style:master-page` (headers/footers) and its `@style:page-layout-name` (physical page geometry).

On `style:page-layout-properties`, physical `@fo:page-width`, `@fo:page-height`, and `@fo:margin-left/right/top/bottom` (plus `style:header-footer-properties`) replace numeric paper codes. `@style:print-orientation` selects `portrait` or `landscape`, `@style:print-page-order` defaults to `ttb` (also `ltr`), `@style:table-centering` defaults to `none` (also `horizontal`, `vertical`, `both`), and `@style:first-page-number` defaults to `1` or `'continue'` (plus `@style:num-format`). Scaling supports `@style:scale-to` (percentage like `'85%'`), `@style:scale-to-pages` (total page cap), or `@style:scale-to-X`/`@style:scale-to-Y` (corresponding to OOXML `fitToWidth`/`fitToHeight` with `fitToPage='1'`). `@style:print` enables layers via a whitespace-separated list (`annotations`, `charts`, `drawings`, `formulas`, `grid`, `headers`, `objects`, `zero-values`); omitting a token suppresses that layer.

## Print headers/footers, repeating titles, and breaks

`style:master-page` holds `style:header`, `style:header-first`, `style:header-left`, `style:footer`, `style:footer-first`, and `style:footer-left`. `@style:display` defaults to `true`; `style:display="false"` disables the banner, and omitting `style:header-left` (or setting its `@style:display="false"`) reuses `style:header` on even pages. Each banner contains either `style:region-left`/`style:region-center`/`style:region-right` blocks or direct `text:p` paragraphs using fields like `text:sheet-name`, `text:page-number`, `text:page-count`, `text:date`, and `text:time`.

Repeating print titles wrap rows inside `table:table-header-rows` and columns inside `table:table-header-columns`. Manual page breaks place `fo:break-before` or `fo:break-after` (`auto` default, `column`, `page`) on `style:table-row-properties` or `style:table-column-properties`: `fo:break-before="page"` on 1-based row/column `N` equals `fo:break-after="page"` on `N - 1` and OOXML `brk/@id = N - 1`.

## Viewer checklist

- Link `table/@table:style-name` → `style:table-properties/@style:master-page-name` → `style:page-layout` for print setup.
- Walk `style:region-left/center/right` inside `style:header` and `style:footer` for three-column print banners.
- Map `fo:break-before="page"` on row `N` (`>= 2`) back to OOXML break-after index `N - 1`.
