---
id: "dml/oi29500-chart-series-labels"
title: "DrawingML chart series, points, and data labels: MS-OI29500 notes (Part 1 §21.2.2, §21.2.3)"
format: "Office Open XML DrawingML charts (series, caches, markers, data labels, picture fills, and series lines)"
elements: ["cat","dLbl","dLblPos","dLbls","f","fmtId","formatting","idx","invertIfNegative","leaderLines","lvl","marker","multiLvlStrCache","multiLvlStrRef","name","numFmt","order","pictureOptions","pt","ptCount","rich","separator","ser","serLines","showBubbleSize","showDLblsOverMax","showLeaderLines","showLegendKey","showPercent","spPr","tx","txPr","v","ST_MarkerStyle","ST_PictureFormat"]
facts: ["dml.oi29500ChartSeriesLabels.catOmittedUsesPointIndex","dml.oi29500ChartSeriesLabels.dLblParentAndTxOverride","dml.oi29500ChartSeriesLabels.dLblPosByChartGroup","dml.oi29500ChartSeriesLabels.dLblsChildrenAndHierarchy","dml.oi29500ChartSeriesLabels.formulaDecodedLength","dml.oi29500ChartSeriesLabels.fmtIdFormattingPivotName","dml.oi29500ChartSeriesLabels.idxUniqueUnsignedCap","dml.oi29500ChartSeriesLabels.invertIfNegativeOnBubble","dml.oi29500ChartSeriesLabels.leaderLinesPieFamily","dml.oi29500ChartSeriesLabels.lvlPtCap","dml.oi29500ChartSeriesLabels.markerShowIgnoredAndLine3D","dml.oi29500ChartSeriesLabels.multiLvlStrCacheAndRef","dml.oi29500ChartSeriesLabels.numFmtSourceLinkedTrendlineLbl","dml.oi29500ChartSeriesLabels.orderUniqueUnsignedCap","dml.oi29500ChartSeriesLabels.pictureOptionsStackAndBlip","dml.oi29500ChartSeriesLabels.ptIdxAndPtCount","dml.oi29500ChartSeriesLabels.richParagraphCharCap","dml.oi29500ChartSeriesLabels.separatorLocaleDefault","dml.oi29500ChartSeriesLabels.serCapsAndRequiredValues","dml.oi29500ChartSeriesLabels.serLinesConnectors","dml.oi29500ChartSeriesLabels.showLabelFlags","dml.oi29500ChartSeriesLabels.spPrFillEffectPersistence","dml.oi29500ChartSeriesLabels.seriesTxDefaultAndTxPr","dml.oi29500ChartSeriesLabels.numericVValueSpace"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# DrawingML chart series, points, and data labels

**What a viewer does with it:** invent missing categories and series names, cap series children, place labels with Office’s per-plot rules, and round-trip caches, markers, pictures, and show-flags the way Excel does.

## Series identity, caches, and formulas

A missing cat on a series is filled with the 1-based index of each point. idx values must be unique in their collection and no larger than 2147483647. Series order uses the same uniqueness and cap among siblings.

f must be a SpreadsheetML formula and the decoded text may not exceed 8192 characters. Numeric v text is a decimal, an integer, or the #N/A token. Numeric and string pt idx values are unique point slots from 0 through count-minus-one (not series indexes); ptCount and idx share the 2147483647 cap. Each lvl may store that many points, but anything past 1,048,576 is dropped on load and save.

multiLvlStrCache and multiLvlStrRef hold category labels or the x-values of a bubble or scatter series. fmtId is capped at 2147483647. The formatting lock does not actually stop restyling. A pivot name must resolve to a real workbook/sheet/table or the chart stays unlinked.

## Series children, markers, and pictures

Scatter, area, bar, line, and bubble series keep at most 254 trendlines. dPt tops out at 4000 inside 3D area, bar, line, or pie groups and 32000 elsewhere (including radar, scatter, and bubble). Area series require val; bubble and scatter series require yVal.

The boolean “show marker” element is ignored. Marker geometry is banned under line3DChart. ST_MarkerStyle auto lets the host pick a shape. invertIfNegative is ignored on bubble charts; negatives are always inverted.

pictureOptions is ignored without a sibling spPr blipFill. pictureStackUnit is legal only with pictureFormat stackScale, and it is skipped under floor. Stretch picture fills are not anisotropic.

On barChart, serLines join neighboring point tops in the same series and need stacked or percentStacked grouping. On ofPieChart they connect the secondary pane to the Other slice.

## Data labels

dLbl is allowed under pivotFmt, or under dLbls that belong to a series. Once dLbl has tx, its numFmt, separator, and show* children are ignored. Chart-group dLbls may not carry delete, dLbl, leaderLines, numFmt, showLeaderLines, spPr, or txPr. Series dLbls override the group; a point dLbl overrides both.

With a series ancestor, dLblPos tokens depend on the plot group: pie families allow bestFit/outEnd/inEnd/ctr; clustered bars add inBase; stacked bars drop outEnd; bubble/line/scatter/stock use l/r/b/t/ctr. Area, 3D area, 3D bar, doughnut, 3D line, and radar must not specify dLblPos. Defaults are bestFit for pies, ctr for area/doughnut and stacked bars, outEnd for clustered bars and radar, and r for bubble/scatter/stock/line/3D line. Without a series ancestor any position token is accepted.

leaderLines need showLeaderLines true and a pie-family ancestor. showBubbleSize needs bubbleChart. showPercent and showLeaderLines need doughnut/of-pie/pie/3D pie; leader lines also need another show* flag true. showLegendKey copies the legend swatch and appears only with a true show* sibling or a tx child. showDLblsOverMax keeps labels past both the axis maximum and the axis minimum. A missing separator is locale-specific, not a fixed comma.

rich text under a label is capped at 255 characters across all p children. Nameless series get a localized SeriesN caption (idx plus one). txPr is discarded when sibling tx contains rich, and only the first p is kept. sourceLinked on numFmt is ignored under trendlineLbl.

Chart spPr may not host grpFill. Fills are not persisted on drop/hi-low/leader/grid lines, unfilled line/scatter/radar series, or trendlines. Effects are dropped on leader lines. scene3d and sp3d are dropped on axes, tables, those line families, seriesLines, and trendlines.

## Viewer checklist

- Invent 1-based categories and SeriesN names when cat or tx is missing.
- Cap trendlines at 254 and dPt at 4000/32000; require val or yVal where Office does.
- Keep idx/order/pt unique and within 2147483647; discard lvl points past 1,048,576.
- Place labels with the per-group dLblPos allow-list and defaults.
- Gate leader lines, percents, bubble size, and legend keys by chart family and sibling flags.
- Ignore show-marker, bubble invertIfNegative, anisotropic picture stretch, and trendlineLbl sourceLinked.
- Strip fills and 3D scene from spPr parents that Excel does not round-trip.
