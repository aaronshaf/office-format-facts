---
id: "sml/xlsx-non-worksheet-pivot-chart-slicer-deps"
title: "SpreadsheetML Non-Worksheet PivotTable — chart, slicer, and timeline deps (MS-XLSX §2.3.3)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["pivotTables", "pivotTable", "slicerCaches", "timelineCache"]
facts: ["sml.xlsxNwpDep.chartDataPath","sml.xlsxNwpDep.slicerPivotTablesGroup","sml.xlsxNwpDep.slicerOlapManualFilter","sml.xlsxNwpDep.slicerNativeManualFilter","sml.xlsxNwpDep.slicerCachePivotMatch","sml.xlsxNwpDep.slicerOlapHierarchyCap","sml.xlsxNwpDep.slicerChartOlapSource","sml.xlsxNwpDep.timelinePivotTablesGroup","sml.xlsxNwpDep.timelineDateFilter","sml.xlsxNwpDep.timelineOlapHierarchyCap","sml.xlsxNwpDep.timelineChartOlapSource","sml.xlsxNwpDep.timelineNativeColumnCap","sml.xlsxNwpDep.cubeFunctionsNwp","sml.xlsxNwpDep.filterPropagation","sml.xlsxNwpDep.nameResolution","sml.xlsxNwpDep.olapVsNativeBranch","sml.xlsxNwpDep.tablesAndCharts","sml.xlsxNwpDep.timelineWholeDays","sml.xlsxNwpDep.noSheetAutofilter","sml.xlsxNwpDep.integrationSummary"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Non-Worksheet PivotTable — chart & filter dependencies

**What a viewer does with it:** after registry resolution, keep chart series, slicers, timelines, and cube functions aligned on the same Non-Worksheet pivot targets and filter encodings.

## Charts

DrawingML charts read the pivot value grid from `pivotTableData`, not worksheet cells. Refresh chart series only after filters are applied to the underlying pivot.

## Slicer caches

- `pivotTables` on the slicer cache lists worksheet pivots **and** chart pivots.
- OLAP caches convert selections to hierarchy manual filters on every associated target.
- Native caches require the same pivot cache id on each associated view.
- At most one OLAP slicer cache per hierarchy.
- If any associated target is a chart on a Non-Worksheet pivot, the slicer cache MUST be OLAP sourced.

## Timeline caches

- `pivotTable` children identify filtered pivots by name (duplicates forbidden).
- Timeline state drives date filters on the matching hierarchy dimension.
- OLAP: one timeline cache per hierarchy; chart targets force OLAP sourcing.
- Native: one timeline cache per data table column.
- Optional whole-day semantics affect date filter boundaries.

Filter changes propagate to all listed pivot targets before reloading `pivotTableData`.