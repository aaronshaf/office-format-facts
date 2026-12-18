---
id: "sml/xlsx-slicer-cache-pivotcache"
title: "SpreadsheetML slicer cache to pivot cache wiring (MS-XLSX §2.3.2.1.2)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["olapSlicerCache", "tabularSlicerCache", "pivotCacheId", "slicerData", "pivotCaches", "pivotCacheDefinition"]
facts: ["sml.xlsxSlicerPc.chapterRole","sml.xlsxSlicerPc.olapDetectionRule","sml.xlsxSlicerPc.tabularDetectionRule","sml.xlsxSlicerPc.olapConnectionRequirement","sml.xlsxSlicerPc.nonOlapConnectionRequirement","sml.xlsxSlicerPc.slicerDataTrueOlap","sml.xlsxSlicerPc.slicerDataFalseTabular","sml.xlsxSlicerPc.multipleCachesPerPivotCache","sml.xlsxSlicerPc.viewLinkNonOlapCacheEquality","sml.xlsxSlicerPc.viewLinkOlapConnectionEquality","sml.xlsxSlicerPc.pivotCacheIdAttribute","sml.xlsxSlicerPc.cacheFieldBinding","sml.xlsxSlicerPc.olapLevelCaches","sml.xlsxSlicerPc.tabularOrderingAttributes","sml.xlsxSlicerPc.noTablePivotMix","sml.xlsxSlicerPc.workbookCacheIndex","sml.xlsxSlicerPc.nwpChartOlapHost","sml.xlsxSlicerPc.pivotCacheDefinitionCrossRef","sml.xlsxSlicerPc.versionedCacheIds","sml.xlsxSlicerPc.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML slicer cache to pivot cache wiring

**What a viewer does with it:** bind each pivot-cache-backed slicer to the correct workbook pivot cache, enforce OLAP versus non-OLAP connection rules, and align `slicerData` flags before translating items into filters.

## OLAP versus tabular hosts

`olapSlicerCache` marks OLAP mode: `pivotCacheId` must reference an OLAP-backed cache with `slicerData` true. `tabularSlicerCache` marks non-OLAP mode: the same id attribute references a non-OLAP cache with `slicerData` false. Multiple slicer caches may share one pivot cache when `sourceName` differs.

## Associations with pivot views

When `pivotTables` lists targets, non-OLAP slicers require identical pivot cache ids on the slicer branch and every filtered pivot, with `slicerData` false on that cache. OLAP slicers require one shared OLAP connection across slicer host and view caches; view caches must not be slicer data hosts and keep `slicerData` false. Chart consumers on non-worksheet pivots force OLAP sourcing.

## Validation pipeline

Detect branch type, resolve `pivotCacheId` through the workbook `pivotCaches` list, load the cache definition, bind `sourceName`, then verify connection and cache-sharing rules for any declared pivot or chart targets.