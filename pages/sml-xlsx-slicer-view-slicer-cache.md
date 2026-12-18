---
id: "sml/xlsx-slicer-view-slicer-cache"
title: "SpreadsheetML slicer view to cache binding (MS-XLSX §2.3.2.2.1)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["slicers", "slicer", "cache", "level", "drawing"]
facts: ["sml.xlsxSlicerViewCache.chapterRole","sml.xlsxSlicerViewCache.nameBinding","sml.xlsxSlicerViewCache.selectionFromCache","sml.xlsxSlicerViewCache.olapLevelBinding","sml.xlsxSlicerViewCache.olapMultiLevelPattern","sml.xlsxSlicerViewCache.multipleViewsSameCache","sml.xlsxSlicerViewCache.multipleViewsSameOlapLevel","sml.xlsxSlicerViewCache.viewPartRoot","sml.xlsxSlicerViewCache.drawingNamePair","sml.xlsxSlicerViewCache.drawingPartHost","sml.xlsxSlicerViewCache.styleAttribute","sml.xlsxSlicerViewCache.cacheNameGlobal","sml.xlsxSlicerViewCache.worksheetIncomingRel","sml.xlsxSlicerViewCache.listPresentation","sml.xlsxSlicerViewCache.noLocalItemStore","sml.xlsxSlicerViewCache.cubeFunctionIndirection","sml.xlsxSlicerViewCache.olapItemsPerLevel","sml.xlsxSlicerViewCache.tabularItemsShared","sml.xlsxSlicerViewCache.tableItemsShared","sml.xlsxSlicerViewCache.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML slicer view to cache binding

**What a viewer does with it:** join worksheet slicer view parts with drawing shapes, bind each view to a slicer cache by name, and render shared selection state from the cache.

## Cache name wiring

Each `CT_Slicer` view carries a `cache` attribute equal to the `name` on a `slicerCacheDefinition`. The view does not store its own item table; checked rows mirror cache selection.

For OLAP caches, the `level` attribute chooses which hierarchy level the list shows. Multi-level hierarchies use one view per level on the same cache. Non-OLAP and OLAP modes both allow multiple views on one cache to duplicate the filter control on the sheet.

## Drawing pairing

Placement comes from the worksheet drawing part: the drawing-hosted slicer shape uses a `CT_Slicer` whose `name` matches the view element in the slicers part. Visual `style` is independent of cache binding.

## Viewer checklist

Load the slicers part, pair names with drawing shapes, resolve the cache part, subset OLAP items by `level` when needed, and write user toggles back to the cache so every bound view and cube formula stays aligned.