---
id: "dml/oi29500-chart-trendlines-layout"
title: "DrawingML chart trendlines, error bars, 3D view, and print layout: MS-OI29500 notes (Part 1 §21.2.2, §21.2.3)"
format: "Office Open XML DrawingML charts (trendlines, error bars, manual layout, 3D view, headers, print, protection, and pivot source)"
elements: ["applyToFront","applyToSides","autoTitleDeleted","backWall","backward","chartObject","data","depthPercent","dispBlanksAs","dispEq","dispRSqr","errBars","errBarType","errDir","errValType","evenFooter","evenHeader","externalData","firstFooter","firstHeader","floor","forward","h","headerFooter","hMode","hPercent","intercept","layout","layoutTarget","legendPos","manualLayout","minus","oddFooter","oddHeader","order","pageMargins","pageSetup","period","perspective","pivotFmt","pivotFmts","pivotSource","plotArea","plus","printSettings","protection","rAngAx","sideWall","thickness","title","trendline","trendlineLbl","trendlineType","userInterface","view3D","w","wMode","x","xMode","y","yMode","ST_ErrValType","ST_LayoutMode","ST_Period","ST_Perspective","ST_TrendlineType"]
facts: ["dml.oi29500ChartTrendlinesLayout.pictureApplyToFrontAndSides","dml.oi29500ChartTrendlinesLayout.autoTitleDeletedIfNoTitle","dml.oi29500ChartTrendlinesLayout.wallsFloor3DOnly","dml.oi29500ChartTrendlinesLayout.forwardBackwardExtents","dml.oi29500ChartTrendlinesLayout.chartObjectAndDataIgnored","dml.oi29500ChartTrendlinesLayout.depthPercentPlotArea","dml.oi29500ChartTrendlinesLayout.dispBlanksAsByType","dml.oi29500ChartTrendlinesLayout.dispEqRSqrAndTrendlineLbl","dml.oi29500ChartTrendlinesLayout.errBarsDirectionTypeCust","dml.oi29500ChartTrendlinesLayout.headerFooterParity","dml.oi29500ChartTrendlinesLayout.externalDataRelOnChartPart","dml.oi29500ChartTrendlinesLayout.hPercentScaling","dml.oi29500ChartTrendlinesLayout.layoutManualPresenceAndFit","dml.oi29500ChartTrendlinesLayout.layoutModesAndBounds","dml.oi29500ChartTrendlinesLayout.legendPosManualOverride","dml.oi29500ChartTrendlinesLayout.pageMarginsSetupPrint","dml.oi29500ChartTrendlinesLayout.periodOrderAndIntercept","dml.oi29500ChartTrendlinesLayout.view3DPerspectiveRAngAx","dml.oi29500ChartTrendlinesLayout.pivotFmtAndSource","dml.oi29500ChartTrendlinesLayout.plotAreaAxisChoiceCap","dml.oi29500ChartTrendlinesLayout.protectionAndUserInterface","dml.oi29500ChartTrendlinesLayout.thicknessCapAndBasis","dml.oi29500ChartTrendlinesLayout.titleDefaultCaption","dml.oi29500ChartTrendlinesLayout.trendlineParentsAndType"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# DrawingML chart trendlines, 3D view, and layout

**What a viewer does with it:** host trendlines and error bars only where Excel does, size 3D scenes from plot-area metrics, apply manualLayout with Office’s mode rewrites, and treat print, protection, and pivot-source notes as implementer constraints rather than the base schema.

## Trendlines and error bars

trendline is legal on standard-grouped area or line charts, clustered bar charts, and on bubble, scatter, or stock. trendlineType/@val is required. Exponential fits use y = a e^(bx). Polynomial order is required (and the order element itself is required) when the type is poly. period is required exactly for movingAvg; ST_Period is an unsigned int starting at 2 with no upper bound, but a period above category-count minus one (yet below 256) round-trips without drawing. intercept rejects non-finite doubles. forward and backward accept any positive finite extent (not only 0 / 0.5 steps); forward is in axis units on scatter/bubble and in categories otherwise.

dispEq and dispRSqr are ignored when trendlineLbl has tx or the type is movingAvg. trendlineLbl styles the annotation, takes its default caption from those flags, yields to tx, stays hidden for movingAvg, and is stored only if dispEq or dispRSqr is true.

errBars are skipped on 3D charts. errBarType and errValType require val. errDir defaults to x on horizontal bars and y elsewhere, loads on any parent, and is written only for line or scatter series. plus and minus are emitted for cust and also for stdErr after a custom session. The sibling val is ignored when the type is stdErr. ST_ErrValType stdDev multiplies each point’s standard deviation by the error value.

## 3D view, walls, and blanks

applyToFront also paints the back wall and is ignored on floor and sideWall. applyToSides paints the floor or side wall and is ignored on the back wall. backWall, floor, and sideWall require a 3D plot group. thickness/@val is at most 100 and is a percent of min(height, width) of the 3D chart, with height coming from hPercent.

depthPercent is a percent of 3D plot-area width. Missing hPercent uses automatic scaling from the plot-area aspect; when present it is a percent of plot-area width and disables that auto height. On pie3DChart it scales the host’s default pie thickness. view3D applies when descendants include a 3D area/bar/line/pie/surface group or a surfaceChart. perspective is twice the stored val in degrees (0 means 0.1°). ST_Perspective is 0..240 degrees. rAngAx overrides perspective and is required before rotX/rotY feed default extrude.

dispBlanksAs is not free-form: each plot group and grouping has an allowed gap/span/zero set and a default (often gap, or zero on stacked or 3D area). Illegal tokens fall back to that default. autoTitleDeleted applies only when the chart has no title. An empty title uses a localized parent-kind string, or the sole series name on a one-series chart, and always needs run properties.

## Manual layout, legend, and plot area

layout under dLbl or trendlineLbl is not saved without manualLayout, even if extLst exists. layoutTarget is forbidden under dispUnitsLbl, dLbl, legend, title, and trendlineLbl. legend or plotArea must specify h, w, x, and y together; label-like parents that set x or y must set both. h and w on those labels are ignored in favor of text-fit. Values of h or w outside 0..1 drop the whole manualLayout.

Office writes hMode/wMode as factor (rewriting edge) and xMode/yMode as edge (rewriting factor). Converted x/y outside 0..1 can make a later load ignore the layout. x/y above 1, below 0 in edge mode, or below -1 in factor mode are ignored. Boxes that would leave the chart are nudged to the nearest in-bounds origin while keeping the stated size. ST_LayoutMode edge measures to the far edge from the chart origin; factor measures size, or offset from the default origin, as a fraction of the chart. legendPos yields to a sibling manualLayout. plotArea may host at most four axes.

## Print, protection, and pivot source

even header/footer strings apply only when differentOddEven is true. first header/footer follow the same parent flag in Office’s notes. odd strings cover every page when that flag is false and skip page one when differentFirst is true. ST_XString escapes are left encoded. alignWithMargins true lines headers up with chart margins.

pageMargins b/t/l/r/header/footer each lie in [0, 49). On save, header and footer margin values are swapped. firstPageNumber is a signed int. paperSize and copies cap at 2147483647; paperSize 256+ is a printer-defined size. useFirstPageNumber is ignored. printSettings invents pageMargins if they are missing. externalData/@id must name a relationship on the chart part.

chartObject and data do not lock editing or data choice. protection applies even on unprotected sheets; only the selection child is saved. userInterface, when present, always turns on UI protection, is not written, and loads as ordinary protection.

pivotFmt may not contain txPr. pivotFmts collects PivotTable-backed formats, not surface bands. pivotSource allows one extLst and caps fmtId at 2147483647.

## Viewer checklist

- Host trendlines only on the listed 2D groups; require type, poly order, and moving-average period.
- Hide equation/R² and trendlineLbl for movingAvg or custom tx; use y = a e^(bx) for exp.
- Skip 3D error bars; default errDir; keep plus/minus after a custom-to-stdErr switch.
- Size 3D depth/height from plot-area width; cap thickness at 100; double perspective; let rAngAx win.
- Require complete manualLayout tuples; rewrite modes on save; clamp or drop out-of-range boxes.
- Swap header/footer margins on save; ignore useFirstPageNumber, chartObject, and data locks.
- Cap plotArea axes at four; bind externalData to the chart part; persist only protection/selection.
