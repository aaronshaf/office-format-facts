---
id: "sml/xlsx-slicer-cache-pivot-view"
title: "SpreadsheetML slicer cache to pivot view wiring (MS-XLSX §2.3.2.1.4)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["slicerCacheDefinition", "pivotTables", "pivotTable", "tabId", "sourceName"]
facts: ["sml.xlsxSlicerPv.chapterRole","sml.xlsxSlicerPv.pivotTablesChild","sml.xlsxSlicerPv.pivotTableEntryShape","sml.xlsxSlicerPv.tabIdSheetBinding","sml.xlsxSlicerPv.tabIdIgnoredForNwp","sml.xlsxSlicerPv.namePivotBinding","sml.xlsxSlicerPv.createdVersionFloor","sml.xlsxSlicerPv.noDuplicateTargets","sml.xlsxSlicerPv.showCalcMbrsUniform","sml.xlsxSlicerPv.calcMembersInFiltersUniform","sml.xlsxSlicerPv.olapManualFilterBridge","sml.xlsxSlicerPv.nonOlapManualFilterBridge","sml.xlsxSlicerPv.nonOlapSharedPivotCache","sml.xlsxSlicerPv.olapSharedConnection","sml.xlsxSlicerPv.olapHierarchyUniqueness","sml.xlsxSlicerPv.chartNwpOlapRequirement","sml.xlsxSlicerPv.includesCharts","sml.xlsxSlicerPv.extensionUri","sml.xlsxSlicerPv.sourceNamePivotProfile","sml.xlsxSlicerPv.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML slicer cache to pivot view wiring

**What a viewer does with it:** read the `pivotTables` group on a slicer cache definition, resolve each `pivotTable` entry to a worksheet or non-worksheet pivot, then push slicer selections into the manual filters for every listed target.

## Association list

The cache definition may include one `pivotTables` container with one or more `pivotTable` children. Each child names a pivot through `name` and, for worksheet pivots, `tabId`. Duplicate pairs are invalid. Non-worksheet pivots ignore `tabId`.

Every referenced pivot must exist, must have `createdVersion` at least three, and all associated pivots must agree on `showCalcMbrs` and `calculatedMembersInFilters`.

## OLAP versus non-OLAP paths

For OLAP slicer data, selected items become OLAP manual filters on the hierarchy identified by `sourceName`. All pivot caches involved must share one OLAP connection; view caches must not be marked as slicer data hosts.

For non-OLAP slicer data, the slicer cache and every associated view must share the same pivot cache with `slicerData` false on that cache. Items map to non-OLAP manual filters on the field named by `sourceName`.

Only one OLAP slicer cache may target a given hierarchy on a view. If any associated consumer is a chart fed by a non-worksheet pivot, the slicer source must be OLAP.

## Packaging notes

Some packages carry `pivotTables` inline; others use the slicer-cache extension URI with a `slicerCachePivotTables` wrapper. Validate `sourceName` against the active data branch before interpreting targets.

## Viewer checklist

Load associations, resolve pivots, verify cache or connection sharing rules, check uniform pivot flags, then apply manual filters on every listed pivot view and non-worksheet chart.