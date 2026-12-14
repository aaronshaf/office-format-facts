---
id: "odf/charts"
title: "ODF chart subdocuments, cell ranges, reverse axes, and CCW pie angles"
format: "ODF 1.4 Charts"
elements: ["draw:object","office:chart","chart:chart","chart:series","chart:axis","chart:legend","chart:data-point","chart:data-label","style:chart-properties","table:table"]
facts: ["odf.chart.subdocument","odf.chart.seriesCellRange","odf.chart.axisScale","odf.chart.pieAngle","odf.chart.classes","odf.chart.stackingAndOrientation","odf.chart.axisBoundsAndLog","odf.chart.legendPosition","odf.chart.dataPointsAndLabels","odf.chart.emptyCellsAndLocalTable","odf.charts.viewer"]
tests: ["corpus/ods/s09-views-outlines-chart.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF embedded charts

**What a viewer does with it:** load the `Object N/content.xml` `office:chart` subdocument referenced by `draw:object`, read `chart:class` (including per-series overrides) and local fallback `<table:table>` data, apply axis bounds, stacking, `chart:treat-empty-cells`, and `chart:reverse-direction`, and convert `chart:angle-offset` counterclockwise degrees.

## Subdocuments, classes, and fallback caches

`draw:object/@xlink:href` points to a packaged ODF subdocument whose `content.xml` holds `chart:chart`, `chart:series`, and a local `table:table` (usually named `local-table`, with header columns/rows for labels) storing cached values for disconnected rendering. `chart:class` selects `chart:bar`, `chart:line`, `chart:circle` (pie), `chart:ring` (doughnut), `chart:area`, `chart:scatter`, `chart:radar`, `chart:bubble`, and related types; per-series `chart:series/@chart:class` overrides create combo charts.

## Stacking, axes, empty cells, and labels

`style:chart-properties` encodes stacking via `@chart:stacked` / `@chart:percentage` and horizontal bars via `@chart:vertical="true"`. `chart:axis/@chart:dimension` (`x`/`y`/`z`) pairs with `@chart:logarithmic`, `@chart:minimum`, `@chart:maximum`, `@chart:reverse-direction`, and secondary `@chart:attached-axis` links. `chart:legend/@chart:legend-position` (`start`, `end`, `top`, `bottom`, corners) places the legend, `chart:data-point` / `chart:data-label` configure per-point styling and labels, `@chart:treat-empty-cells` selects `leave-gap`, `use-zero`, or `ignore`, and `chart:angle-offset` starts counter-clockwise from 3 o'clock (`90` = top dead center).

- Open `Object N/content.xml` via `draw:object` href.
- Read fallback `<table:table>` caches when range links are unresolved, honoring `chart:treat-empty-cells`.
- Apply per-series `chart:class`, stacking flags, and `chart:axis` bounds/logarithmic scales.
- Convert `(90 - deg) mod 360` when bridging between ODF and OOXML.
