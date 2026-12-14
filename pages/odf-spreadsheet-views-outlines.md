---
id: "odf/spreadsheet-views-outlines"
title: "ODF Calc View Settings, Nested Row/Column Groups, and Physical Sizing"
format: "ODF Calc"
elements: ["config:config-item-map-named","style:table-properties","table:table-row-group","table:table-column-group","style:table-column-properties","style:table-row-properties"]
facts: ["odf.calc.viewSettings","odf.calc.writingModeGrid","odf.calc.rowColGroups","odf.calc.colWidth","odf.calc.rowHeight","odf.calcViewsOutlines.viewer"]
tests: ["corpus/ods/s09-views-outlines-chart.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc View Settings, Nested Row/Column Groups, and Physical Sizing

**What a viewer does with it:** read per-sheet gridline, zoom, and split state from `settings.xml`, derive outline depth by recursively traversing `table:table-row-group` and `table:table-column-group` wrappers (honoring `table:display="false"` / `table:visibility="collapse"`), and use physical CSS/FO length units for column widths and row heights.

## View state and writing direction

Workbook UI properties such as `ShowGrid`, `ZoomValue`, and split coordinates are stored inside `settings.xml` config item maps rather than inside `content.xml` table markup. Right-to-left sheet progression comes from `style:table-properties/@style:writing-mode="rl-tb"`.

## Recursive outline groups and physical dimensions

Unlike flat `@outlineLevel` integers, ODF nests `table:table-row-group` and `table:table-column-group` directly around child rows and columns; viewers count group nesting recursively (capping at depth 7 if mapping back to OOXML). Column widths (`style:column-width`) and row heights (`style:row-height`) use exact physical lengths (`cm`, `mm`, `in`, `pt`).

- Recurse into `table:table-row-group` before collecting rows or hidden states.
- Respect both `table:display="false"` on groups and `table:visibility="collapse"` on child rows.
- Parse physical column width and row height lengths independently of font metrics.
