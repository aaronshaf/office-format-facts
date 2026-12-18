---
id: "sml/xlsx-slicer-cross-filtering"
title: "SpreadsheetML slicer cross-filtering and items (MS-XLSX §2.3.2.1.6–§2.3.2.1.7)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["tabularSlicerCache", "olapSlicerCache", "i", "nd", "crossFilter", "selections"]
facts: ["sml.xlsxSlicerXf.chapterRole","sml.xlsxSlicerXf.filterInputs","sml.xlsxSlicerXf.tabularNdMeaning","sml.xlsxSlicerXf.olapNdMeaning","sml.xlsxSlicerXf.ndAbsentWhenCrossFilterNone","sml.xlsxSlicerXf.crossFilterEnum","sml.xlsxSlicerXf.crossFilterDefaults","sml.xlsxSlicerXf.crossFilterScopeTabular","sml.xlsxSlicerXf.crossFilterScopeOlap","sml.xlsxSlicerXf.itemSelectionTabular","sml.xlsxSlicerXf.tabularIndexBinding","sml.xlsxSlicerXf.tabularOrderAttrs","sml.xlsxSlicerXf.tabularSortEnum","sml.xlsxSlicerXf.olapRangeWindows","sml.xlsxSlicerXf.olapSelectionsGroup","sml.xlsxSlicerXf.itemsChapterLink","sml.xlsxSlicerXf.showMissingTabular","sml.xlsxSlicerXf.customListSortTabular","sml.xlsxSlicerXf.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML slicer cross-filtering and items

**What a viewer does with it:** keep slicer buttons in sync when other slicers or Pivot manual filters change the data, using `nd` on tabular and OLAP cache items and `crossFilter` on the owning cache or OLAP level.

## Cross-filter inputs

Cross filtering recomputes whether each slicer item still has backing tuples whenever any slicer cache linked to the same PivotTable view or any manual filter on that view changes. Tabular items expose no-data through `nd`; OLAP members use the same flag on `CT_OlapSlicerCacheItem`. When tabular `crossFilter` is `none`, `nd` must not appear.

## Ordering and selection

`ST_SlicerCacheCrossFilter` chooses among `none`, `showItemsWithDataAtTop`, and `showItemsWithNoData`, defaulting to `showItemsWithDataAtTop`. Tabular caches store item order via `sortOrder`, `crossFilter`, and `customListSort`; each `i` row binds to a Pivot cache field index `x`, with at least one `s=true`. OLAP caches partition members into ranges with `startItem` and record filter choices under `selections`.

## Viewer checklist

- Gather all caches and manual filters for each Pivot view.
- Recompute `nd` after every filter change.
- Respect per-level `crossFilter` on OLAP hierarchies.
- Map selected tabular indices and OLAP selections into Pivot manual filters.