---
id: "dml/oi29500-chart-axes"
title: "DrawingML chart axes and axis simple types: MS-OI29500 notes (Part 1 §21.2.2, §21.2.3)"
format: "Office Open XML DrawingML charts (category, date, value, and series axes; display units; tick marks)"
elements: ["axId","axPos","builtInUnit","catAx","crossAx","crossesAt","custUnit","dateAx","majorTickMark","majorUnit","max","min","minorUnit","orientation","serAx","tickLblSkip","tickMarkSkip","valAx","ST_AxisUnit","ST_BuiltInUnit","ST_Crosses","ST_Orientation","ST_Skip"]
facts: ["dml.oi29500ChartAxes.axIdCapAndChartLinkage","dml.oi29500ChartAxes.axPosIgnoredUseCrossing","dml.oi29500ChartAxes.axisCrossIdLinkage","dml.oi29500ChartAxes.crossAxUnsignedCap","dml.oi29500ChartAxes.crossesAtValueKind","dml.oi29500ChartAxes.axisBoundDoubleLimits","dml.oi29500ChartAxes.displayUnitBuiltIn","dml.oi29500ChartAxes.displayUnitCustom","dml.oi29500ChartAxes.majorTickMarkRole","dml.oi29500ChartAxes.dateAxisUnitMinimums","dml.oi29500ChartAxes.scalingOrientationMeaning","dml.oi29500ChartAxes.serAxNumFmtPersistence","dml.oi29500ChartAxes.tickLabelAndMarkIntervals","dml.oi29500ChartAxes.stAxisUnitPositiveFinite","dml.oi29500ChartAxes.stBuiltInUnitTrillionsScale","dml.oi29500ChartAxes.stCrossesAutoZeroPlacement","dml.oi29500ChartAxes.stOrientationAxisDirection","dml.oi29500ChartAxes.stSkipSignedInteger"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# DrawingML chart axes and axis types

**What a viewer does with it:** wire axis ids and crossings the way Excel does, place axes without relying on axPos, apply display-unit labels, honor date-axis unit floors, and interpret the ST_* axis types with Office’s tighter numeric rules.

## Axis identity, crossing, and position

axId/@val is capped at 2147483647 and must match a chart-level axId that belongs to a catAx, dateAx, serAx, or valAx on the same chart. axPos is ignored; use crosses on valAx, crossesAt on catAx or dateAx, and the perpendicular axis orientation instead.

crossAx/@val is likewise capped and must point at another chart axis id. catAx, dateAx, and valAx all require axId and crossAx values that resolve to chart-level axis ids.

## Crossing values, bounds, and display units

crossesAt is typed by the axis being crossed: decimals on valAx, date serial integers on dateAx, and 1-based category indexes on catAx. Non-finite doubles are rejected on crossesAt, max, min, and custUnit.

builtInUnit sets the axis display unit and, when dispUnitsLbl has no tx child, supplies the default unit caption. custUnit does the same for custom multipliers.

## Ticks, scale, and series axis

majorTickMark/@val controls major tick placement in Office, not minor ticks. On dateAx, majorUnit and minorUnit must be at least 1. scaling orientation states whether values increase or decrease along the axis.

serAx keeps numFmt for round-trip storage but does not format labels from it. tickLblSkip and tickMarkSkip are draw intervals for labels and marks.

## Simple types

ST_AxisUnit must be a finite double greater than zero. ST_BuiltInUnit trillions divides by one trillion, not one billion. ST_Crosses autoZero crosses at zero when possible, otherwise at the minimum for positive-only or non-numeric axes, or at the maximum when all values are negative. ST_Orientation on axes names scale direction. ST_Skip is a signed int restriction rather than unsigned short.

## Viewer checklist

- Match every axis axId and crossAx to a chart-level axis id within 2147483647.
- Ignore axPos; drive placement from crosses, crossesAt, and orientation.
- Reject non-finite doubles on crossing values, min/max, and custUnit.
- Apply builtInUnit and custUnit to both scaling and default dispUnitsLbl text.
- Enforce date-axis major/minor units ≥ 1 and Office tick-skip interval semantics.
- Preserve serAx numFmt on save without using it to format labels.