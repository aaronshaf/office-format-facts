---
id: "sml/xlsx-slicer-cache-table"
title: "SpreadsheetML slicer cache table association (MS-XLSX §2.3.2.1.3)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["slicerCacheDefinition", "extLst", "tableSlicerCache", "tableId"]
facts: ["sml.xlsxSlicerCacheTable.chapterRole","sml.xlsxSlicerCacheTable.detectionRule","sml.xlsxSlicerCacheTable.tableIdHost","sml.xlsxSlicerCacheTable.sourceTypeMarker","sml.xlsxSlicerCacheTable.sourceNameTableField","sml.xlsxSlicerCacheTable.multipleCachesPerTable","sml.xlsxSlicerCacheTable.pivotCacheAlternative","sml.xlsxSlicerCacheTable.noOlapDataBranch","sml.xlsxSlicerCacheTable.noTabularPivotBranch","sml.xlsxSlicerCacheTable.extensionUri","sml.xlsxSlicerCacheTable.workbookTableResolve","sml.xlsxSlicerCacheTable.columnClauseSeparate","sml.xlsxSlicerCacheTable.pivotViewsOptional","sml.xlsxSlicerCacheTable.filterStateInCache","sml.xlsxSlicerCacheTable.definedNameSlot","sml.xlsxSlicerCacheTable.partRoot","sml.xlsxSlicerCacheTable.tablesAsSlicerConsumers","sml.xlsxSlicerCacheTable.itemDistinctValues","sml.xlsxSlicerCacheTable.crossFilterStillApplies","sml.xlsxSlicerCacheTable.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML slicer cache table association

**What a viewer does with it:** detect table-backed slicer caches on the cache definition part, resolve the hosting structured table, then build items from column values instead of pivot cache indices.

## Declaring table source mode

When `extLst` on `slicerCacheDefinition` contains `tableSlicerCache`, the cache is table-sourced. The `tableId` attribute names the workbook table that supplies rows. This path is separate from OLAP or tabular pivot cache branches.

`sourceName` on the cache definition still names the associated table field for relationships that reach pivot consumers.

## Sharing and consumers

Multiple caches may reference the same table. A cache may also list `pivotTables` targets when the slicer should push filters into pivot views.

Selection and cross-filter metadata remain on the cache; bound slicer views read that state through the cache name.

## Viewer checklist

Locate the table extension on the cache part, validate `tableId`, pair it with the column binding from the table-column rules, materialize distinct column values, and honor any pivot view wiring.