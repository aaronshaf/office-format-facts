---
id: "sml/xlsx-slicer-source-data"
title: "SpreadsheetML slicer source data profiles (MS-XLSX §2.3.2.1.1)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["slicerCacheDefinition", "slicerCacheData", "olapSlicerCache", "tabularSlicerCache", "tableSlicerCache", "sourceName"]
facts: ["sml.xlsxSlicerSrc.chapterRole","sml.xlsxSlicerSrc.pivotCachePath","sml.xlsxSlicerSrc.tablePath","sml.xlsxSlicerSrc.sourceNameRole","sml.xlsxSlicerSrc.pivotFieldSourceName","sml.xlsxSlicerSrc.olapHierarchySourceName","sml.xlsxSlicerSrc.tableFieldSourceName","sml.xlsxSlicerSrc.dataChildRequired","sml.xlsxSlicerSrc.olapBranchMarker","sml.xlsxSlicerSrc.tabularBranchMarker","sml.xlsxSlicerSrc.tableExtensionMarker","sml.xlsxSlicerSrc.mutuallyExclusiveProfiles","sml.xlsxSlicerSrc.filterPivotViewsOptional","sml.xlsxSlicerSrc.cubeFunctionAlignment","sml.xlsxSlicerSrc.partIdentity","sml.xlsxSlicerSrc.distinctValuesSemantics","sml.xlsxSlicerSrc.crossFilterDependency","sml.xlsxSlicerSrc.timelineContrast","sml.xlsxSlicerSrc.refreshImplication","sml.xlsxSlicerSrc.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML slicer source data profiles

**What a viewer does with it:** decide whether a slicer cache reads from a pivot cache field or a table column, then build distinct item lists from the matching branch before any pivot view filtering.

## Source profiles

Pivot-cache-backed slicers resolve `sourceName` against cache fields or OLAP hierarchies and follow `pivotCacheId` on the olap or tabular branch. Table-backed slicers use `tableSlicerCache` with `tableId` and column instead of pivot item indices.

Only one primary profile should be active per cache definition. Worksheet cube functions and shared slicer parts still honor the same profile encoded in the cache part.

## Classification pipeline

Read `sourceName`, detect olap versus tabular versus table markers under `slicerCacheData` or extensions, resolve backing ids, build items, then optionally consume `pivotTables` targets. Timeline parts reuse pivot cache ids but are not slicer caches.