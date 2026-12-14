---
id: "odf/charts"
title: "ODF chart subdocuments, cell ranges, reverse axes, and CCW pie angles"
format: "ODF 1.4 Charts"
elements: ["draw:object","office:chart","chart:series","chart:axis","style:chart-properties"]
facts: ["odf.chart.subdocument","odf.chart.seriesCellRange","odf.chart.axisScale","odf.chart.pieAngle","odf.charts.viewer"]
tests: ["corpus/ods/s09-views-outlines-chart.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF embedded charts

**What a viewer does with it:** load the `Object N/content.xml` `office:chart` subdocument referenced by `draw:object`, inspect local fallback `<table:table>` series values, apply `chart:reverse-direction`, and convert `chart:angle-offset` counterclockwise degrees.

## Subdocuments and fallback caches

`draw:object/@xlink:href` points to a packaged ODF subdocument whose `content.xml` holds `chart:chart`, `chart:series`, and a local `table:table` storing cached values for disconnected rendering.

## Axis reversal and pie start angles

`style:chart-properties/@chart:reverse-direction="true"` flips the axis scale direction; `chart:angle-offset` starts counter-clockwise from 3 o'clock (`90` = top dead center).

- Open `Object N/content.xml` via `draw:object` href.
- Read fallback `<table:table>` caches when range links are unresolved.
- Convert `(90 - deg) mod 360` when bridging between ODF and OOXML.
