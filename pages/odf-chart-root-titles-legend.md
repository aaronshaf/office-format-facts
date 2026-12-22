---
id: "odf/chart-root-titles-legend"
title: "ODF chart root, titles, coordinate region, and legend (ODF 1.4 Part 3 §11.1–§11.4)"
format: "ODF 1.4 Schema"
elements: ["chart:chart","chart:title","chart:subtitle","chart:footer","chart:coordinate-region","chart:legend"]
facts: ["odf.chartRoot.chartElement","odf.chartRoot.titleElement","odf.chartRoot.subtitleAndFooterElements","odf.chartRoot.captionCellRangeOverride","odf.chartRoot.coordinateRegionPolarClasses","odf.chartRoot.legendElement","odf.chartRoot.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF chart root, titles, coordinate region, and legend

**What a viewer does with it:** treat `chart:chart` as the chart body root, resolve title/subtitle/footer text from `table:cell-range` over `text:p` (and place `chart:title` beside an axis when nested there), size polar and circle/ring plots from a bounding-circle coordinate-region with pie-offset rules, and skip the legend unless `chart:legend` is present.

## Chart root (§11.1)

`chart:chart` sits directly inside `office:chart` and houses captions, the legend, the plot, an optional local `table:table`, a `dr3d:scene`, and drawing-shape overlays. It accepts `chart:class`, `chart:column-mapping`, `chart:row-mapping`, `chart:style-name`, `svg:height`, `svg:width`, `xlink:href`, `xlink:type`, and `xml:id`.

Its allowed children are `chart:footer`, `chart:legend`, `chart:plot-area`, `chart:subtitle`, `chart:title`, `dr3d:scene`, `draw:a`, `draw:caption`, `draw:circle`, `draw:connector`, `draw:control`, `draw:custom-shape`, `draw:ellipse`, `draw:frame`, `draw:g`, `draw:line`, `draw:measure`, `draw:page-thumbnail`, `draw:path`, `draw:polygon`, `draw:polyline`, `draw:rect`, `draw:regular-polygon`, and `table:table`.

## Title, subtitle, and footer (§11.2)

| Element | Parent | Attributes | Children | Role |
|---------|--------|------------|----------|------|
| `chart:title` | `chart:chart` or `chart:axis` | `chart:style-name`, `svg:x`, `svg:y`, `table:cell-range` | `text:p` | Chart heading, or an axis caption when nested under `chart:axis` |
| `chart:subtitle` | `chart:chart` | `chart:style-name`, `svg:x`, `svg:y`, `table:cell-range` | `text:p` | Secondary heading |
| `chart:footer` | `chart:chart` | `chart:style-name`, `svg:x`, `svg:y`, `table:cell-range` | `text:p` | Caption beneath the plot area |

- **Cell-range override:** each of these three may take wording from a child `text:p`, from `table:cell-range`, or from both. When both sources are present, display the cells' string and ignore the paragraph. When `table:cell-range` is omitted, display the child `text:p`.
- **Axis title:** a `chart:title` inside `chart:axis` is drawn beside that axis rather than as the chart heading.

## Coordinate region for polar and circle classes (§11.3)

`chart:coordinate-region` is an empty child of `chart:plot-area` with `svg:x`, `svg:y`, `svg:width`, and `svg:height`.

- **2D Cartesian:** live axis intervals form a rectangle that excludes tick marks, axis labels, axis titles, and data labels. Scale that rectangle in both axes until it coincides with the positioning box, and shift the plot so the two rectangles coincide.
- **Polar / circle / ring:** `chart:radar`, `chart:filled-radar`, `chart:circle`, and `chart:ring` have no Cartesian axes. Take the smallest circle enclosing the plot geometry (still ignoring ticks, labels, axis titles, and data labels); the coordinate-region is that circle's axis-aligned bounding box.
- **Pie-offset:** a per-point `chart:pie-offset` greater than zero must not grow the coordinate-region (an exploded slice may stick out). The same attribute on the series element must grow the region.
- **Fit and centering:** scale polar, circle, and ring geometry equally in x and y until the coordinate-region is as large as possible without overflowing the positioning rectangle, then center it there. Producers ought to emit a square positioning rectangle for these classes.
- **Other classes:** non-predefined chart classes that also lack Cartesian axes have implementation-defined coordinate-region behavior; three-dimensional cases follow §11.5.

## Legend (§11.4)

`chart:legend` sits under `chart:chart` and accepts `chart:legend-align`, `chart:legend-position`, `chart:style-name`, `style:legend-expansion`, `style:legend-expansion-aspect-ratio`, `svg:height`, `svg:width`, `svg:x`, and `svg:y`. Its only child is an optional `text:p`.

- Omitting `chart:legend` means the chart draws no legend.
- A child `text:p`, if present, is the legend's heading.
- Legend strings come from `chart:categories` on the x-axis and pair with data points in the same sequence those points appear.
- Legend swatch drawing follows the `chart:class` attribute.

## Viewer checklist

- Read `chart:chart` under `office:chart` for class, mapping, style, size, and xlink locators, then walk title, subtitle, footer, legend, plot-area, local table, and drawing-shape children.
- Prefer `table:cell-range` over a sibling `text:p` for title, subtitle, and footer; draw `chart:title` beside its axis when nested in `chart:axis`.
- On radar, filled-radar, circle, and ring plots, derive the coordinate-region from the smallest enclosing circle (ticks and labels excluded), ignore per-point pie-offset, honor series pie-offset, then uniform-scale and center inside the positioning rectangle (preferably a square).
- On 2D Cartesian plots, size the coordinate-region from live axis intervals (ticks and labels excluded) so it matches the positioning rectangle in both width and height.
- Omit the legend when `chart:legend` is absent; otherwise use its attributes, optional `text:p` heading, x-axis category labels paired in document order, and `chart:class` marker graphics.
