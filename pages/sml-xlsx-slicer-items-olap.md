---
id: "sml/xlsx-slicer-items-olap"
title: "SpreadsheetML OLAP slicer items (MS-XLSX §2.3.2.1.6.2)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["olapSlicerCache", "olapSlicerCacheLevelData", "olapSlicerCacheRange", "olapSlicerCacheItem", "olapSlicerCacheSelections"]
facts: ["sml.xlsxSlicerOlapItem.chapterRole","sml.xlsxSlicerOlapItem.hierarchyMemberSemantics","sml.xlsxSlicerOlapItem.olapBranchRoot","sml.xlsxSlicerOlapItem.rangesPerLevel","sml.xlsxSlicerOlapItem.levelDataOrdering","sml.xlsxSlicerOlapItem.startItemOffset","sml.xlsxSlicerOlapItem.rangeWindowAlignment","sml.xlsxSlicerOlapItem.rangeItemCap","sml.xlsxSlicerOlapItem.cachedRowElement","sml.xlsxSlicerOlapItem.selectionsContainer","sml.xlsxSlicerOlapItem.selectionEntry","sml.xlsxSlicerOlapItem.filterVsCacheRows","sml.xlsxSlicerOlapItem.levelUniqueName","sml.xlsxSlicerOlapItem.levelSortOrder","sml.xlsxSlicerOlapItem.levelCrossFilter","sml.xlsxSlicerOlapItem.ndOnOlapRow","sml.xlsxSlicerOlapItem.viewLevelBinding","sml.xlsxSlicerOlapItem.multiLevelCache","sml.xlsxSlicerOlapItem.pivotCacheHost","sml.xlsxSlicerOlapItem.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML OLAP slicer items

**What a viewer does with it:** page OLAP hierarchy members through level-scoped range windows, paint rows using cross-filter `nd` flags, and read the selections block for the active OLAP filter set.

## Ranges and selections

OLAP caches organize members per hierarchy level. Each `levelData` node defines sort and cross-filter behavior for the full ordered member list on that level. Ranges chunk cached rows: `startItem` names the zero-based offset into that list and must be zero or a multiple of one thousand; each range carries between one and one thousand item elements.

Filter membership lives in `olapSlicerCacheSelections`, separate from which members are materialized in ranges. Slicer views bound to OLAP caches also name an `olapLevel` unique name to choose which level's ranges to display.

## Viewer pipeline

Resolve `pivotCacheId` on the OLAP branch, select `levelData` matching the view level, expand ranges into global indices, apply `nd` for exhausted members, and merge `selections` when pushing OLAP manual filters on linked pivot views.