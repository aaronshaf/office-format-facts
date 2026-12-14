---
id: "dml/charts"
title: "DrawingML chart packaging, series caches, axis scaling, and pie slice angles"
format: "OOXML DrawingML Charts"
elements: ["c:chartSpace","c:ser","c:numCache","c:orientation","c:firstSliceAng"]
facts: ["dml.chart.packaging","dml.chart.seriesCache","dml.chart.axisOrientation","dml.chart.pieAngles","dml.chart.legendPos","dml.charts.viewer"]
tests: ["corpus/xlsx/s09-views-outlines-chart.xlsx","corpus/xlsx/alloy-dangling-chart.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# DrawingML charts

**What a viewer does with it:** validate `drawingN.xml.rels` -> `chartN.xml` targets, read cached `strCache`/`numCache` series points, flip reversed `maxMin` axes, and normalize `firstSliceAng` clockwise modulo 360.

## Packaging and cached series

`/xl/charts/chartN.xml` parts are reached through drawing relationships (`c:chart/@r:id`). Each `c:ser` stores cached string and numeric points alongside formula strings (`c:f`) so read-only renderers avoid live workbook recalculation.

## Axis orientation, pie angles, and legend

`c:scaling/c:orientation` selects `minMax` or `maxMin` progression; `c:firstSliceAng` starts at 12 o'clock clockwise (`0..359` deg). Missing chart parts (verified in [charts.als](../formal/alloy/charts.als)) leave `c:chart/@r:id` dangling.

- Guard against dangling `c:chart/@r:id` drawing targets.
- Read cached series literals first.
- Convert clockwise 12-o'clock pie start angles when bridging to ODF.
