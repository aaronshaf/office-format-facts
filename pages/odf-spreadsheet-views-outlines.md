---
id: "odf/spreadsheet-views-outlines"
title: "ODF Calc View Settings, Nested Row/Column Groups, and Physical Sizing"
format: "ODF Calc"
elements: ["config:config-item-map-named","style:table-properties","table:table-row-group","table:table-column-group","table:table-column","table:table-row","style:table-column-properties","style:table-row-properties"]
facts: ["odf.calc.viewSettings","odf.calc.writingModeGrid","odf.calc.rowColGroups","odf.calc.colWidth","odf.calc.rowHeight","odf.calc.splitFreezeModes","odf.calc.displayAndZoomSettings","odf.calc.groupDisplayFlag","odf.calc.colVisibilityAndRepeat","odf.calc.rowVisibilityAndRepeat","odf.calc.tableSheetVisibility","odf.calcViewsOutlines.viewer"]
tests: ["corpus/ods/s09-views-outlines-chart.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc View Settings, Nested Row/Column Groups, and Physical Sizing

**What a viewer does with it:** read per-sheet display, zoom, cursor, and split/freeze state from `settings.xml`, honor sheet visibility (`@table:display`) and RTL writing mode (`rl-tb`), traverse nested `table:table-row-group` and `table:table-column-group` wrappers recursively, and resolve physical CSS/FO dimensions and repeat/visibility flags on columns and rows.

## View settings, splits, writing direction, and tab state

Calc stores workbook and per-sheet UI state inside `settings.xml` (`office:settings/config:config-item-set` and `config:config-item-map-named[@config:name='Tables']`, where per-sheet maps override view defaults):

- Display and zoom keys: `ActiveTable`, `ShowGrid`, `ShowZeroValues`, `HasColumnRowHeaders`, `IsOutlineSymbolsSet`, `ShowPageBreakPreview`, `ZoomType` (`0` = explicit percent), `ZoomValue` (normal zoom, typically `100`), and `PageViewZoomValue` (page-break preview zoom, typically `60`).
- Split and freeze keys: `HorizontalSplitMode` and `VerticalSplitMode` (`0` unsplit, `1` movable pixel/twip splitter, `2` frozen row or column count), `HorizontalSplitPosition`, `VerticalSplitPosition`, quadrant scroll origins (`PositionLeft`, `PositionRight`, `PositionTop`, `PositionBottom`), `ActiveSplitRange` (`0..3`), and 0-based `CursorPositionX`/`CursorPositionY`.

On `style:table-properties`, `@style:writing-mode="rl-tb"` flips sheet progression right-to-left (vs `lr-tb`), `@table:display="false"` (default `true`) hides the sheet tab while keeping cells cross-sheet addressable, and `@table:tab-color` (ODF 1.4) stores an `#RRGGBB` tab color.

## Recursive outline groups and physical column/row sizing

Unlike flat OOXML `@outlineLevel` integers, ODF wraps grouped rows and columns recursively inside `table:table-row-group` and `table:table-column-group` elements of arbitrary grammar depth (clamped at `7` when mapping back to OOXML). `@table:display` defaults to `true`; `table:display="false"` marks a collapsed group, and Calc also writes `table:visibility="collapse"` on member `table:table-row` or `table:table-column` elements so table renderers skip hidden bands directly.

`table:table-column` defaults `@table:visibility` to `visible` (also `collapse` for manual/outline hide and `filter` for filter hide) and `@table:number-columns-repeated` to `1`, applying `style:table-column-properties` (`@style:column-width` in `cm`/`mm`/`in`/`pt`, `@style:rel-column-width`, `@style:use-optimal-column-width`) and fallback `@table:default-cell-style-name` across `N` columns. `table:table-row` likewise defaults `@table:visibility` to `visible` and `@table:number-rows-repeated` to `1`, sizing heights via `style:table-row-properties` (`@style:row-height` in `cm`/`mm`/`in`/`pt`, `@style:min-row-height`, and `@style:use-optimal-row-height` triggering content-driven expansion when `true`). Viewers must trim large trailing blank row/column repeat counts to populated sheet bounds.

## Viewer checklist

- Traverse nested `table:table-row-group` and `table:table-column-group` wrappers recursively to derive outline depth.
- Read `ShowGrid`, `ZoomValue`, and freeze/split cursor offsets from `settings.xml` when present.
- Convert physical `@style:column-width` and `@style:row-height` lengths rather than applying OOXML zero-digit heuristics.
