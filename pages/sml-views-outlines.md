---
id: "sml/views-outlines"
title: "OOXML SpreadsheetML Sheet Views, Outlines, Column Widths, and Row Heights"
format: "OOXML SpreadsheetML"
elements: ["sheetViews","sheetView","pane","outlinePr","col","row","sheetFormatPr"]
facts: ["sml.view.sheetViews","sml.view.freezePanes","sml.outline.levels","sml.outline.collapsedState","sml.sizing.columns","sml.sizing.rows","sml.viewsOutlines.viewer"]
tests: ["corpus/xlsx/s09-views-outlines-chart.xlsx","corpus/xlsx/alloy-invalid-outline-level.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Sheet Views, Outlines, Column Widths, and Row Heights

**What a viewer does with it:** default `showGridLines` to `true`, `rightToLeft` to `false`, and `zoomScale` to `100` (clamped `10..400`), enforce the `0..7` outline level ceiling across row/column groups, compute column widths from Normal-font `'0'` digit metrics, and honor `row/@ht` in points when `customHeight="1"`.

## Views and panes

Each `sheetView` sets zoom (`10..400`), gridline display, and right-to-left sheet orientation. An optional `pane` child defines split/frozen offsets via `xSplit`, `ySplit`, `topLeftCell`, and `state` (`split`, `frozen`, `frozenSplit`).

## Outlines, column widths, and row heights

`row/@outlineLevel` and `col/@outlineLevel` range from `0` (ungrouped) through `7`; values above `7` violate SpreadsheetML limits (modeled in [sheet_outlines.als](../formal/alloy/sheet_outlines.als)). Collapsed groups hide detail rows (`hidden="1"`) while setting `collapsed="1"` on the summary row positioned by `outlinePr/@summaryBelow` (default `true`). Column widths measure Normal-font `'0'` glyph widths plus padding, while explicit row heights require `customHeight="1"` to override automatic sizing above `sheetFormatPr/@defaultRowHeight`.

- Clamp `zoomScale` into `10..400` and treat omitted `showGridLines` as `true`.
- Reject or clamp `outlineLevel > 7` when loading outline groups.
- Apply `row/@ht` (points) only when `customHeight="1"`.
