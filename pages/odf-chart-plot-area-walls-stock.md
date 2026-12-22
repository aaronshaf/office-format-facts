---
id: "odf/chart-plot-area-walls-stock"
title: "ODF chart plot area, walls, floor, and stock markers (ODF 1.4 Part 3 §11.5–§11.8, §11.20–§11.22)"
format: "ODF 1.4 Schema"
elements: ["chart:plot-area","chart:coordinate-region","chart:wall","chart:floor","chart:stock-gain-marker","chart:stock-loss-marker","chart:stock-range-line","dr3d:light"]
facts: ["odf.chartPlotArea.plotAreaElement","odf.chartPlotArea.viewportAndCoordinateRegion","odf.chartPlotArea.scene3DAndProjectionBounds","odf.chartPlotArea.wallElement","odf.chartPlotArea.floorElement","odf.chartPlotArea.stockGainMarkerElement","odf.chartPlotArea.stockLossMarkerElement","odf.chartPlotArea.stockRangeLineElement","odf.chartPlotArea.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF chart plot area, walls, floor, and stock markers

**What a viewer does with it:** establish the chart viewport from `chart:coordinate-region` or `chart:plot-area` (unless auto-layout flags override them), handle 3D scene transforms and extruded or cuboid projection bounds, draw `chart:wall` and `chart:floor` surfaces, and style stock chart candlesticks and range stems.

## Plot area and viewport sizing (§11.5–§11.6)

`chart:plot-area` sits directly inside `chart:chart` and houses the coordinate system, axes, series, walls, floor, stock styling markers, and 3D lighting. It accepts `svg:x`, `svg:y`, `svg:width`, `svg:height`, `chart:style-name`, `chart:data-source-has-labels`, `xml:id`, and the full set of `dr3d:*` scene attributes (`dr3d:ambient-color`, `dr3d:distance`, `dr3d:focal-length`, `dr3d:lighting-mode`, `dr3d:projection`, `dr3d:shade-mode`, `dr3d:shadow-slant`, `dr3d:transform`, `dr3d:vpn`, `dr3d:vrp`, `dr3d:vup`).

Its allowed children are `chart:axis`, `chart:coordinate-region`, `chart:floor`, `chart:series`, `chart:stock-gain-marker`, `chart:stock-loss-marker`, `chart:stock-range-line`, `chart:wall`, and `dr3d:light`.

- **Viewport rectangle and scaling:** `svg:x`, `svg:y`, `svg:width`, and `svg:height` define the viewport rectangle. Viewers scale the projected plot uniformly to the largest size that fits inside that rectangle and center it there.
- **Coordinate-region override:** when a child `chart:coordinate-region` is present, its `svg:x`, `svg:y`, `svg:width`, and `svg:height` replace the plot area's viewport attributes.
- **Auto-layout override:** when the style referenced by `chart:plot-area` sets both `chart:auto-position` and `chart:auto-size` to `true`, all explicit positioning and sizing attributes on `chart:plot-area` and any child `chart:coordinate-region` are disregarded.
- **3D projection bounds:** in 3D mode, `chart:plot-area` behaves like a `dr3d:scene` (rotating via `dr3d:transform` and lit by `dr3d:light`). For 3D `chart:circle` and `chart:ring` plots, the extruded `chart:coordinate-region` box governs scaling and centering; for 3D Cartesian plots, the cuboid formed by the active axis intervals governs scaling and centering; for other 3D classes, the bounds are implementation-defined.

## Walls and floor (§11.7–§11.8)

| Element | Parent | Attributes | Children | Role |
|---------|--------|------------|----------|------|
| `chart:wall` | `chart:plot-area` | `chart:style-name`, `svg:width` | none | Backdrop across the full 2D plot box, or two orthogonal panels in 3D (`svg:width` = thickness) |
| `chart:floor` | `chart:plot-area` | `chart:style-name`, `svg:width` | none | Base plane (`svg:width` = thickness); required alongside `chart:wall` in 3D charts |

## Stock chart styling markers (§11.20–§11.22)

Three empty child elements of `chart:plot-area` carry `chart:style-name` to style stock charts:

- `chart:stock-gain-marker`: styles candlestick bodies where close exceeds open.
- `chart:stock-loss-marker`: styles candlestick bodies where close is below open.
- `chart:stock-range-line`: styles vertical stems linking each period's minimum and maximum values.

## Viewer checklist

- Disregard explicit placement and size on both `chart:plot-area` and `chart:coordinate-region` when both `chart:auto-position` and `chart:auto-size` are `true` in the applied chart style.
- Otherwise, read viewport bounds from `chart:coordinate-region` if present, falling back to `chart:plot-area`, and center a uniformly scaled projection inside that box.
- Apply `dr3d:*` attributes and `dr3d:light` nodes for 3D plot areas, anchoring projection bounds to the extruded bounding box for 3D circle/ring plots or the axis-interval cuboid for 3D Cartesian plots.
- Draw `chart:wall` across the 2D plot area, or as two orthogonal panels with `svg:width` thickness paired with a mandatory `chart:floor` in 3D plots.
- Resolve styles on `chart:stock-gain-marker`, `chart:stock-loss-marker`, and `chart:stock-range-line` for candlestick fills and min-max stems.
