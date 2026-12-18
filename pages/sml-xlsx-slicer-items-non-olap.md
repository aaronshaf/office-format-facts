---
id: "sml/xlsx-slicer-items-non-olap"
title: "SpreadsheetML non-OLAP slicer items (MS-XLSX §2.3.2.1.6.1)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["tabularSlicerCache", "tabularSlicerCacheItem", "sourceName", "pivotCacheId"]
facts: ["sml.xlsxSlicerTabItem.chapterRole","sml.xlsxSlicerTabItem.distinctColumnValues","sml.xlsxSlicerTabItem.orderedItemSequence","sml.xlsxSlicerTabItem.sourceNameFieldLink","sml.xlsxSlicerTabItem.xCacheItemIndex","sml.xlsxSlicerTabItem.uniqueXPerCache","sml.xlsxSlicerTabItem.selectionOnItem","sml.xlsxSlicerTabItem.dataExistsOnItem","sml.xlsxSlicerTabItem.sortOrderAttr","sml.xlsxSlicerTabItem.crossFilterAttr","sml.xlsxSlicerTabItem.customListSortAttr","sml.xlsxSlicerTabItem.showMissingAttr","sml.xlsxSlicerTabItem.pivotCacheChapterLink","sml.xlsxSlicerTabItem.pivotViewFiltering","sml.xlsxSlicerTabItem.itemsContainerElement","sml.xlsxSlicerTabItem.labelResolutionPath","sml.xlsxSlicerTabItem.refreshRebuild","sml.xlsxSlicerTabItem.sortEnum","sml.xlsxSlicerTabItem.viewListSource","sml.xlsxSlicerTabItem.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML non-OLAP slicer items

**What a viewer does with it:** expand tabular slicer cache rows into a button list by binding each item index to a pivot cache field value, then honor selection and no-data flags when syncing pivot manual filters.

## Tabular item model

Non-OLAP caches store an ordered sequence of tabular item elements. Attribute `x` points at a pivot cache record item on the field named by `sourceName`; two items must not share the same `x`. Captions come from the cache field item, not redundant text on every row.

Container attributes `sortOrder`, `crossFilter`, `customListSort`, and `showMissing` control list ordering and whether missing field members appear. Per-item `s` drives filtering; `nd` reflects cross-filter data existence on linked pivot views.

## Viewer pipeline

Confirm the tabular branch and `pivotCacheId`, match `sourceName` to a cache field, walk items in document order, resolve labels through cache indices, and push manual filters for selected rows. Table-backed caches use a different item encoding and should not interpret `x`.