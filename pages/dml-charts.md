---
id: "dml/charts"
title: "DrawingML chart packaging, series caches, axis scaling, and pie slice angles"
format: "OOXML DrawingML Charts"
elements: ["c:chartSpace","c:plotArea","c:ser","c:numCache","c:grouping","c:barDir","c:catAx","c:valAx","c:dateAx","c:dLbls","c:dispBlanksAs","c:orientation","c:firstSliceAng","c:spPr","c:txPr"]
facts: ["dml.chart.packaging","dml.chart.seriesCache","dml.chart.axisOrientation","dml.chart.pieAngles","dml.chart.legendPos","dml.chart.plotAreaFamilies","dml.chart.groupingAndBarDir","dml.chart.axesAndScaling","dml.chart.dataLabelsAndLegendEntries","dml.chart.blanksAndVisibility","dml.chart.spPrAndTxPrStyling","dml.charts.viewer"]
tests: ["corpus/xlsx/s09-views-outlines-chart.xlsx","corpus/xlsx/alloy-dangling-chart.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# DrawingML charts

**What a viewer does with it:** validate `drawingN.xml.rels` -> `chartN.xml` targets, read cached `strCache`/`numCache` series points, resolve `c:plotArea` chart families and axis pairs via `c:axId`/`c:crossAx`, flip reversed `maxMin` axes, and normalize `firstSliceAng` clockwise modulo 360.

## Packaging, plot families, and cached series

`/xl/charts/chartN.xml` parts are reached through drawing relationships (`c:chart/@r:id`). Each `c:ser` stores cached string and numeric points alongside formula strings (`c:f`) so read-only renderers avoid live workbook recalculation. One `c:plotArea` hosts single or combo chart types (`c:barChart`, `c:lineChart`, `c:pieChart`, `c:scatterChart`, `c:areaChart`, `c:doughnutChart`, `c:radarChart`, `c:bubbleChart`), with `c:grouping` (`clustered`, `stacked`, `percentStacked`, `standard`), `c:barDir` (`col` vertical vs `bar` horizontal), and `c:overlap`.

## Axes, scaling, blanks, and styling

Chart elements bind to `c:catAx`, `c:valAx`, `c:dateAx`, or `c:serAx` blocks via matching `c:axId` integers and paired `c:crossAx` links. `c:scaling` sets `c:orientation` (`minMax` or `maxMin`), `c:logBase` (`2..1000`), and `c:min`/`c:max` bounds. `c:dispBlanksAs` (`gap`, `span`, or schema default `zero`) and `c:plotVisOnly` (default `true`) govern blank points and hidden worksheet cells. `c:firstSliceAng` starts at 12 o'clock clockwise (`0..359` deg). Missing chart parts (verified in [charts.als](../formal/alloy/charts.als)) leave `c:chart/@r:id` dangling.

## Data labels, legends, and shape/text properties

`c:dLbls` cascades from chart group to `c:ser` to 0-indexed `c:dLbl`, while `c:legend` (`c:legendPos`, `c:overlay`) and `c:legendEntry/@c:delete` control legend items. `c:spPr` applies fills, `a:ln` strokes, and effects across chart containers or single `c:dPt` points, while `c:txPr` applies DrawingML `a:bodyPr`/`a:p` text styles.

- Guard against dangling `c:chart/@r:id` drawing targets.
- Read cached series literals first and apply `c:dispBlanksAs` / `c:plotVisOnly`.
- Resolve `c:axId` / `c:crossAx` axis pairs and `c:logBase` before layout.
- Convert clockwise 12-o'clock pie start angles when bridging to ODF.
