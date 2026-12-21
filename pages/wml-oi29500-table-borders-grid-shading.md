---
id: "wml/oi29500-table-borders-grid-shading"
title: "WordprocessingML table borders, grid, and shading: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:bidiVisual","w:bottom","w:end","w:start","w:top","w:cantSplit","w:cnfStyle","w:divId","w:gridAfter","w:gridBefore","w:gridSpan","w:header","w:headers","w:hidden","w:hideMark","w:insideH","w:insideV","w:jc","w:shd","w:tbl","w:tblBorders"]
facts: ["wml.oi29500Tbl.cellMarginExceptionNil","wml.oi29500Tbl.cellMarginDefaultWidth","wml.oi29500Tbl.cantSplitClipping","wml.oi29500Tbl.crossReferenceOnly","wml.oi29500Tbl.divIdZero","wml.oi29500Tbl.gridAfterIgnored","wml.oi29500Tbl.gridBeforeLimit","wml.oi29500Tbl.gridSpanZero","wml.oi29500Tbl.headerHiddenIgnored","wml.oi29500Tbl.insideBorderCellSpacing","wml.oi29500Tbl.tblBorderConflict","wml.oi29500Tbl.tblAlignmentDefault","wml.oi29500Tbl.tblShadingCellSpacing","wml.oi29500Tbl.cellShadingFallback","wml.oi29500Tbl.tblMergeAdjacent"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML table borders, grid, and shading

**What a viewer does with it:** where Word departs from the standard for table-level and row-level borders, grid columns, margins, and shading, follow Word's reading so that laid-out tables match what users see in Word.

## Margins, row splitting, and divisions

A cell margin exception whose type is `nil` is skipped entirely. A margin default whose type is `pct` or `auto` is read as zero. A row marked `cantSplit` starts on a new page and any overflow is clipped rather than continued, so a paginator must not split it. The `divId` value of `0` is not allowed.

## Grid columns and spans

`gridAfter` is dropped when it conflicts with the table grid, and Word only discards zero or negative counts. `gridBefore` must not exceed the grid column count; larger values give unpredictable results, and only non-negative values are meaningful. A `gridSpan` of `0` behaves as a span of `1`.

## Ignored accessibility and visibility markers

Word ignores `header` and `headers` cell references altogether. A `hidden` flag placed inside a table style definition has no effect.

## Borders

Inside horizontal and vertical borders are still subject to the cell conflict algorithm even when the table has cell spacing. Table-level inside borders can also conflict with cell borders when spacing is nonzero, so both must go through the same resolver.

## Alignment, shading, and table merging

With no alignment in the style chain, Word keeps the table indentation rather than forcing zero. Table shading is painted only into the cell spacing gaps, and `val` must be present. A cell's shading falls back to the table style when the `shd` element is absent; when both theme tint and theme shade are given, tint wins, and a missing `themeFill` falls back to `fill`.

Two adjacent `tbl` elements with the same style merge into one table unless one of them is absolutely positioned.

## Viewer checklist

- Skip nil-typed margin exceptions; treat pct and auto margin defaults as zero.
- Clip overflow for `cantSplit` rows that are taller than a page.
- Normalise `gridSpan` 0 to 1 and drop out-of-range `gridAfter` and `gridBefore` values.
- Ignore header references and hidden flags that sit in a table style.
- Run inside and table-level borders through the same conflict resolver regardless of cell spacing.
