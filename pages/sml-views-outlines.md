---
id: "sml/views-outlines"
title: "OOXML SpreadsheetML Sheet Views, Outlines, Column Widths, and Row Heights"
format: "OOXML SpreadsheetML"
elements: ["bookViews","workbookView","sheetViews","sheetView","pane","selection","outlinePr","col","row","sheetFormatPr"]
facts: ["sml.view.sheetViews","sml.view.freezePanes","sml.outline.levels","sml.outline.collapsedState","sml.sizing.columns","sml.sizing.rows","sml.view.modesAndDisplayFlags","sml.view.paneSplitSemantics","sml.view.selectionSqref","sml.view.workbookViewTabs","sml.sizing.sheetFormatPr","sml.sizing.colRowFlags","sml.row.autoLineHeightAndWrap","sml.viewsOutlines.viewer"]
tests: ["corpus/xlsx/s09-views-outlines-chart.xlsx","corpus/xlsx/alloy-invalid-outline-level.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Sheet Views, Outlines, Column Widths, and Row Heights

**What a viewer does with it:** map `bookViews/workbookView` tab settings to `sheetView` modes, display flags, and `zoomScale` (`100` default, clamped `10..400`), distinguish twip `split` panes from row/column-count `frozen` panes, enforce the `0..7` outline level ceiling across row/column groups, compute column widths from Normal-font `'0'` digit metrics, and honor `row/@ht` in points when `customHeight="1"`.

## Workbook tabs, sheet views, panes, and selections

`bookViews/workbookView` defaults `activeTab` (0-based ordinal into `workbook/sheets/sheet`) to `0`, `firstSheet` to `0`, `tabRatio` to `600`, `showHorizontalScroll`/`showVerticalScroll`/`showSheetTabs` to `true`, and `visibility` to `visible`, while `sheets/sheet/@state` selects `visible`, `hidden`, or `veryHidden`. Worksheet `sheetViews/sheetView` links via `@workbookViewId` and configures `@view` (`normal` default, `pageBreakPreview`, `pageLayout`), `@topLeftCell`, `@zoomScale` (default `100`, bounded `10..400`, plus per-mode `zoomScaleNormal`, `zoomScalePageLayoutView`, `zoomScaleSheetLayoutView`), and display flags (`showGridLines=true`, `showRowColHeaders=true`, `showZeros=true`, `showOutlineSymbols=true`, `showWhiteSpace=true`, `defaultGridColor=true`, `rightToLeft=false`, `tabSelected=false`, `showFormulas=false`).

`sheetView/pane` defaults `@state` to `split` and `@activePane` to `topLeft` (four quadrants: `bottomRight`, `topRight`, `bottomLeft`, `topLeft`). In `state="split"`, `xSplit` and `ySplit` measure splitter offsets in twips (`1/20 pt`, `0` omits split on that axis); in `state="frozen"` or `"frozenSplit"`, `xSplit` counts visible frozen columns on the left and `ySplit` counts visible frozen rows at the top, while `topLeftCell` sets the upper-left scrollable cell in the lower-right pane. Up to 4 `sheetView/selection` elements store `@pane` (default `topLeft`), `@activeCellId` (default `0`), `@sqref` (default `A1`, whitespace-separated ranges), and focused `@activeCell`.

## Outlines, default metrics, and column/row sizing

`row/@outlineLevel` and `col/@outlineLevel` range from `0` (ungrouped) through `7`; values above `7` violate SpreadsheetML limits (modeled in [sheet_outlines.als](../formal/alloy/sheet_outlines.als)). `sheetPr/outlinePr` defaults `summaryBelow` and `summaryRight` to `true`, while collapsed groups hide member rows/columns (`hidden="1"`) and mark `collapsed="1"` on the adjacent summary row or column.

`worksheet/sheetFormatPr` requires `defaultRowHeight` (`15` pt default) and defaults `baseColWidth` to `8`, `customHeight`/`zeroHeight`/`thickTop`/`thickBottom` to `false`, and `outlineLevelRow`/`outlineLevelCol` cache depths to `0` (`0..7`); when `defaultColWidth` is omitted, unstyled widths derive from `baseColWidth` digit widths plus padding. On `cols/col` (1-based `min..max`), `width` measures Normal-style `'0'` glyphs plus padding, `bestFit="1"` flags auto-fitted width, `customWidth="1"` marks explicit width overrides, and `style`/`hidden`/`phonetic`/`outlineLevel`/`collapsed` default to `0`/`false`. On `sheetData/row`, `ht` (in points) overrides `sheetFormatPr/@defaultRowHeight` only when `customHeight="1"` (clipping overflowing wrapped lines vertically), whereas omitted/false `customHeight` auto-expands across wrapped lines (`alignment/@wrapText="1"`) and explicit `LF` breaks using the tallest font's single-line height plus cell vertical padding; `s` applies only when `customFormat="1"`, and `spans` (`minCol:maxCol`) is a non-normative extent hint.

## Viewer checklist

- Clamp `sheetView/@zoomScale` into `10..400` and default omitted `showGridLines` to `true` and `rightToLeft` to `false`.
- Reject or clamp `row/@outlineLevel` and `col/@outlineLevel` above `7` while preserving `outlinePr` summary directions.
- Use `col/@width` (Normal-font `'0'` digit units) and honor `row/@ht` in points when `customHeight="1"`.
