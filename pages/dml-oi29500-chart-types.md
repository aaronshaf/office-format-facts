---
id: "dml/oi29500-chart-types"
title: "DrawingML chart plot types and grouping: MS-OI29500 notes (Part 1 §21.2.2, §21.2.3)"
format: "Office Open XML DrawingML charts (plot-area chart groups, bar/line/area/pie/scatter/surface families, and ST_* chart enums)"
elements: ["areaChart","bar3DChart","barChart","barDir","bubble3D","bubbleChart","doughnutChart","explosion","gapDepth","gapWidth","grouping","holeSize","lineChart","ofPieChart","ofPieType","overlap","pie3DChart","pieChart","radarChart","radarStyle","scatterChart","secondPiePt","shape","splitPos","splitType","surface3DChart","surfaceChart","varyColors","ST_BarDir","ST_BarGrouping","ST_Grouping","ST_HoleSize","ST_RadarStyle","ST_ScatterStyle","ST_Shape","ST_SplitType"]
facts: ["dml.oi29500ChartTypes.plotGroupSerCap255","dml.oi29500ChartTypes.barChartSerLinesOne","dml.oi29500ChartTypes.barDirRequiredAttribute","dml.oi29500ChartTypes.bubbleChartDisallowsBubble3D","dml.oi29500ChartTypes.doughnutHoleSizeRequired","dml.oi29500ChartTypes.explosionUnsignedCap","dml.oi29500ChartTypes.gapDepthCategorySpacing","dml.oi29500ChartTypes.gapWidthClusterAndOfPie","dml.oi29500ChartTypes.groupingLineAreaOnly","dml.oi29500ChartTypes.holeSizeRequiredAttribute","dml.oi29500ChartTypes.ofPieChartLayout","dml.oi29500ChartTypes.ofPieTypeRequiredAttribute","dml.oi29500ChartTypes.overlapAdjacentSeries","dml.oi29500ChartTypes.pieChartsFirstSeriesOnly","dml.oi29500ChartTypes.radarStyleRequiredAttribute","dml.oi29500ChartTypes.secondPiePtIndexRules","dml.oi29500ChartTypes.bar3DShapePlacement","dml.oi29500ChartTypes.splitPosRanges","dml.oi29500ChartTypes.splitTypeDefaultPosition","dml.oi29500ChartTypes.varyColorsByPointRules","dml.oi29500ChartTypes.stBarDirAnd3DShape","dml.oi29500ChartTypes.stBarGroupingStandardLikeClustered","dml.oi29500ChartTypes.stGroupingAppliesChartWide","dml.oi29500ChartTypes.stRadarStyleSeriesOverride","dml.oi29500ChartTypes.stScatterStyleOfficeRewrites","dml.oi29500ChartTypes.stShapeTruncatedSolids"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# DrawingML chart plot types and grouping

**What a viewer does with it:** cap series counts, honor required grouping attributes, lay out pie-of-pie and bar charts with Office spacing rules, and load scatter and shape enums with Excel’s compatibility rewrites.

## Plot groups and shared limits

areaChart, bar3DChart, bubbleChart, lineChart, line3DChart, radarChart, scatterChart, surface3DChart, and surfaceChart each allow at most 255 ser children. barChart allows only one serLines child. barDir/@val is required. bubbleChart cannot host bubble3D as a direct child.

## Bars, bubbles, doughnuts, and pies

gapDepth measures category spacing along the depth axis as a percentage of bar, column, line, or base depth. gapWidth on bar families sets cluster spacing along the category axis; on ofPieChart it sets the primary pie radius. grouping applies to line and area charts in Office, not columns. overlap sets within-category overlap between neighboring series.

doughnutChart requires a holeSize child; holeSize/@val is required and may start at 1 per ST_HoleSize. pieChart and pie3DChart render only the first ser (up to 255 may be stored). explosion/@val is capped at 2147483647.

## Pie-of-pie, splits, and color variation

ofPieChart pairs a primary pie with a secondary pie or bar and folds secondary values into an Other slice. ofPieType/@val is required. secondPiePt/@val is a unique zero-based series index capped at 2147483647.

splitType/@val is required; when omitted Office splits by position at ceil(pointCount/3). ST_SplitType auto is unsupported. splitPos ranges depend on splitType (0–32000 for pos, 0–100 for percent) and non-finite doubles are rejected.

varyColors enables per-point colors and markers when allowed; Office skips it on area, stock, filled radar, and multi-series charts.

## 3D bars, radar, scatter, and shape enums

bar3DChart/shape sets the default 3D marker shape; ser/shape is allowed only under bar3DChart. radarStyle/@val is required and ST_RadarStyle may be overridden per series.

ST_BarDir picks horizontal versus vertical orientation; 3D geometry comes from shape, not rectangles. ST_BarGrouping standard matches clustered on 2D and depth-clustered on 3D. ST_Grouping names series grouping methods chart-wide.

ST_ScatterStyle none fails load; smooth, line, and marker styles rewrite to smoothMarker or lineMarker on save. Per-series line and marker settings may override the scatter style. ST_Shape pyramidToMax and coneToMax draw truncated pyramids or cones aimed at the chart maximum and clipped at each marker.

## Viewer checklist

- Cap ser at 255 on the listed plot groups; keep barChart serLines at one.
- Require barDir, holeSize, ofPieType, radarStyle, and splitType where Office does.
- Reject bubble3D under bubbleChart and scatter style none.
- Use Office gapDepth/gapWidth/ofPie and splitPos semantics.
- Draw pies from the first series only; enforce doughnut holeSize.
- Apply varyColors only for supported single-series cases.
- Rewrite legacy scatter styles and render truncated 3D bar shapes per ST_Shape.