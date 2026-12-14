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

**What a viewer does with it:** load the `Object N/content.xml` `office:chart` subdocument via `draw:object/@xlink:href`, resolve `chart:class` (with per-series overrides) and local fallback `<table:table>` caches, apply stacking, axis bounds/reversal, and `chart:treat-empty-cells`, and convert counter-clockwise `chart:angle-offset`.

## Subdocuments, classes, and local table cache

Charts reside in packaged subdocuments (`Object N/content.xml`) whose `office:body/office:chart` contains `<chart:chart>` and `<chart:plot-area>`. While `<chart:series>` and `<chart:categories>` cite spreadsheet ranges via `@chart:values-cell-range-address`, embedded chart subdocuments store a fallback local `<table:table>` (typically `table:name="local-table"`) using `table:table-header-columns` for category labels and `table:table-header-rows` for series titles so standalone viewers render without parent sheet evaluation.

`chart:chart/@chart:class` selects from 12 families (`chart:bar`, `chart:line`, `chart:circle`, `chart:ring`, `chart:area`, `chart:scatter`, `chart:radar`, `chart:filled-radar`, `chart:bubble`, `chart:stock`, `chart:surface`, `chart:gantt`), and per-series `chart:series/@chart:class` overrides allow combo bar/line plots inside one plot area.

## Stacking, axes, pie angles, empty cells, and labels

- **Stacking & orientation (`style:chart-properties`):** `@chart:stacked="false"` + `@chart:percentage="false"` gives clustered; `@chart:stacked="true"` gives stacked; `@chart:percentage="true"` gives percent-stacked (overriding `stacked`); `@chart:vertical="true"` flips `chart:bar` from vertical columns to horizontal bars.
- **Axes & bounds (`chart:axis`):** `@chart:dimension` is `x`, `y`, or `z`. `style:chart-properties` supplies `@chart:reverse-direction`, `@chart:logarithmic` (base-10), `@chart:minimum`, `@chart:maximum`, and `@chart:interval-major`. Secondary axes declare another `<chart:axis chart:dimension="y">` with a distinct `@chart:name` cited by `chart:series/@chart:attached-axis`.
- **Pie start angle:** `style:chart-properties/@chart:angle-offset` rotates counter-clockwise from 3 o'clock (`90deg` default = 12 o'clock), and slices advance counter-clockwise unless the y-axis carries `chart:reverse-direction="true"`.
- **Empty cells:** `@chart:treat-empty-cells` selects `leave-gap`, `use-zero`, or `ignore`—defaulting to `ignore` on `chart:scatter` and `leave-gap` on all other classes.
- **Legend & data points:** `chart:legend` accepts `@chart:legend-position` (`start`, `end`, `top`, `bottom`, `top-start`, `bottom-start`, `top-end`, `bottom-end`), `@chart:legend-align` (`start`, `center`, `end`), manual `svg:x`/`svg:y`, and `style:legend-expansion`. Sequential `<chart:data-point>` children (with `@chart:repeated`, default `1`) and `<chart:data-label>` (`text:p` overrides) combine with `@chart:data-label-number` (`none`, `value`, `percentage`, `value-and-percentage`), `@chart:data-label-text`, and `@chart:data-label-symbol`.

## Viewer checklist

- Open `Object N/content.xml` (`office:chart/chart:chart`) referenced by `draw:object/@xlink:href`.
- Fall back to local subdocument `<table:table>` caches when range references are unavailable, honoring `chart:treat-empty-cells`.
- Apply per-series `chart:class`, stacking flags, secondary `@chart:attached-axis`, and logarithmic/reversed `chart:axis` settings.
- Convert `(90 - deg) mod 360` between ODF counter-clockwise 3-o'clock `chart:angle-offset` and OOXML clockwise 12-o'clock `c:firstSliceAng`.
