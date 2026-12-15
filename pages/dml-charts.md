---
id: "dml/charts"
title: "DrawingML chart packaging, series caches, axis scaling, and pie slice angles"
format: "OOXML DrawingML Charts"
elements: ["c:chartSpace","c:plotArea","c:ser","c:numCache","c:grouping","c:barDir","c:gapWidth","c:overlap","c:catAx","c:valAx","c:dateAx","c:dLbls","c:dispBlanksAs","c:orientation","c:firstSliceAng","c:spPr","c:txPr","c:title","c:autoTitleDeleted"]
facts: ["dml.chart.packaging","dml.chart.seriesCache","dml.chart.axisOrientation","dml.chart.pieAngles","dml.chart.legendPos","dml.chart.plotAreaFamilies","dml.chart.groupingAndBarDir","dml.chart.axesAndScaling","dml.chart.dataLabelsAndLegendEntries","dml.chart.blanksAndVisibility","dml.chart.spPrAndTxPrStyling","dml.chart.chartSpaceBgAndAutoTitle","dml.chart.barGapWidthAndOverlap","dml.chart.valAxAutoScaling","dml.chart.txPrInheritanceOrder","dml.chart.roundedCornersAndExtentAspect","dml.chart.manualLayout","dml.chart.catNumFmtAndDate1904","dml.chart.stockChartHiLowLines","dml.chart.pointSpaceCoordsAndLineMinZero","dml.chartex.chartSpaceAndTypes","dml.chart.lineMarkerNoneSuppression","dml.charts.viewer"]
tests: ["corpus/xlsx/s09-views-outlines-chart.xlsx","corpus/xlsx/alloy-dangling-chart.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# DrawingML charts

**What a viewer does with it:** verify `drawingN.xml.rels` -> `/xl/charts/chartN.xml` targets, read cached `c:strCache`/`c:numCache` (or literal) series data, resolve `c:plotArea` families and `c:axId`/`c:crossAx` axis pairs, honor `c:manualLayout`, flip `maxMin` axes, and interpret `c:firstSliceAng` clockwise from 12 o'clock.

## Packaging, plot families, and cached series

Embedded OOXML charts live in `/xl/charts/chartN.xml` (`c:chartSpace`) linked from `drawingN.xml` via `c:chart/@r:id`. Each `c:ser` stores cached string labels (`c:strRef/c:strCache`) and numeric points (`c:numRef/c:numCache`) beside worksheet formula strings (`c:f`) so viewers render without evaluating formulas.

A single `c:plotArea` supports 2D families (`c:barChart`, `c:lineChart`, `c:pieChart`, `c:doughnutChart`, `c:areaChart`, `c:scatterChart`, `c:radarChart`, `c:bubbleChart`, `c:stockChart`) and combo plots placing multiple chart-type blocks side-by-side bound to primary or secondary axes via `c:axId`. Modern Office 2016+ ChartEx charts (`cx:chartSpace`, namespace `http://schemas.microsoft.com/office/drawing/2014/chartex`) add `boxWhisker`, `waterfall`, `funnel`, `treemap`, `sunburst`, `histogram`, `paretoLine`, and `regionMap` layouts backed by `cx:chartData/cx:data` (`cx:strDim` + `cx:numDim`). On `c:lineChart` and `c:scatterChart`, `c:marker/c:symbol/@val="none"` suppresses both plotted point markers and the marker glyph in the legend key. In `c:stockChart`, series with `c:spPr/a:ln/a:noFill` and `c:marker/c:symbol="none"` paint no connecting line or marker; visuals come from `c:hiLowLines`, optional `c:upDownBars`, and series with visible markers. `c:grouping` sets `clustered`, `stacked`, `percentStacked`, or `standard` (for line/area/bar); `c:barDir` defaults to `col` (vertical columns) vs `bar` (horizontal bars); stacked/percent-stacked bar groups typically pair with `c:overlap/@val="100"`. Bar slot geometry follows `U = S * 100 - (S - 1) * overlap + gapWidth` (default `gapWidth=150`, signed `overlap` `-100..100` where negative values insert intra-cluster gaps), giving `barWidth = W * 100 / U` and series pitch `barWidth * (100 - overlap) / 100`.

## Axes, scaling, pie angles, blanks, and manual layout

Each chart group references two (or three in 3D) `c:axId/@val` integers matching `c:catAx`, `c:valAx`, `c:dateAx`, or `c:serAx`, which cross-link via `c:crossAx/@val`. Inside `c:scaling`:

- `c:orientation` defaults to `minMax`; `maxMin` reverses progression (`c:delete="1"` hides the axis line and labels).
- `c:logBase` sets logarithmic base (`2..1000`), and `c:min`/`c:max` set explicit bounds; when `c:min`/`c:max`/`c:majorUnit` are omitted on `c:valAx`, engines choose nice `1/2/5 * 10^k` steps with headroom above the data max (anchoring bar baselines at `0`, and anchoring all-positive line value axes at `0` unless `max - min < max / 6`). Authored chart `a:defRPr/@sz` (`1/100 pt`) and `a:ln/@w` (`EMU / 12700 pt`) map 1:1 in the chart's physical point extent (unstyled labels default to `10pt`).
- Category-axis cached numeric points (`c:numCache`) format through `c:numCache/c:formatCode`, overridden by the axis `c:numFmt/@formatCode` whenever `c:numFmt/@sourceLinked="0"`. Date serials follow `c:date1904`: when absent/false (1900 system), serials `1..59` count from `1899-12-31`, serial `60` is phantom `1900-02-29`, and serials `>= 61` count from `1899-12-30`; when `c:date1904/@val="1"`, serial `0` is `1904-01-01`. In format codes, `m`/`mm` denotes minutes immediately after `h` or before `s`, and months otherwise.

On pie charts, `c:firstSliceAng` rotates clockwise from 12 o'clock in whole degrees `[0, 360]` (default `0`), while `c:explosion/@val` offsets slices radially by an unsigned percentage of pie radius.

`c:dispBlanksAs` sets blank-cell handling to `gap` (interrupt line/omit bar), `span` (bridge line), or schema default `zero` (note Excel commonly emits explicit `val="gap"`), while `c:plotVisOnly` defaults to `true` (skipping hidden rows/columns).

When explicit placement is present, `c:layout/c:manualLayout` positions elements via `c:x`, `c:y`, `c:w`, `c:h` paired with `c:xMode`/`c:yMode`/`c:wMode`/`c:hMode` (`edge` normalized `[0..1]` offset from `chartSpace` top-left, or `factor` relative to auto-layout anchor/dimension) and `c:layoutTarget` (`outer` schema default including tick labels/titles vs `inner` inner plot canvas).

## Data labels, legends, and shape/text styling

`c:dLbls` cascades from chart group -> `c:ser/c:dLbls` -> point `c:dLbl` (`0`-based `c:idx/@val`, where `c:delete="1"` hides an entry), toggling `c:showVal`, `c:showCatName`, `c:showSerName`, `c:showPercent`, `c:showBubbleSize`, `c:showLegendKey` and placing labels at `bestFit`, `b`, `ctr`, `inBase`, `inEnd`, `l`, `outEnd`, `r`, or `t`. `c:legend` places entries via `c:legendPos` (`b`, `tr`, `l`, `r` default, `t`), `c:overlay="1"`, and `c:legendEntry` (`c:delete="1"` hides items).

`c:spPr` embeds DrawingML fills, `a:ln` strokes, and effects across `c:chartSpace`, `c:plotArea`, `c:ser`, `c:dPt` (`0`-based `c:idx/@val` overriding single bars/slices), axes, `c:majorGridlines`, and `c:legend`; `c:txPr` embeds `a:bodyPr` and `a:p` text styles, cascading from `a:r/a:rPr` -> element `c:txPr/a:pPr/a:defRPr` -> `c:chartSpace/c:txPr` -> theme fonts/colours (with `a:lumMod`/`a:lumOff`). On `c:chartSpace/c:spPr`, picture fills (`a:blipFill/a:blip/@r:embed`) resolve through the Chart Part's own OPC relationships (e.g. `ppt/charts/_rels/chart1.xml.rels`), never the host slide or document `.rels`, and `a:ln/@w` draws the outer chart border in EMUs. When `c:title` lacks a `c:tx` child and `c:autoTitleDeleted` is `0` or omitted, viewers synthesize the automatic title (`series[0].name` for a single series, or `"Chart Title"` for multi-series charts). Non-overlay titles reserve vertical band height proportional to `c:title/c:txPr/a:defRPr/@sz` (`sz / 100` pt) above `c:plotArea`; `c:roundedCorners` defaults to `false` (sharp 90° corners, `rx = 0`), and embedded chart `wp:extent`/`a:ext` clamping must scale `cx`/`cy` uniformly to preserve aspect ratio.

## Viewer checklist

- Validate `c:chart/@r:id` drawing targets before reading `c:chartSpace` (`corpus/xlsx/alloy-dangling-chart.xlsx`).
- Read `strCache`/`numCache` (or `strLit`/`numLit`) directly, honoring `c:dispBlanksAs` and `c:plotVisOnly`.
- Wire `c:axId`/`c:crossAx` pairs, flip `maxMin` axes, apply `c:manualLayout`, and convert clockwise 12-o'clock `c:firstSliceAng` (`0..360`).
