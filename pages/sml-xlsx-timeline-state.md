---
id: "sml/xlsx-timeline-state"
title: "SpreadsheetML timeline cache state (MS-XLSX §2.3.5.1.4)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["timelineCacheDefinition", "state", "selection", "bounds", "pivotCacheId"]
facts: ["sml.xlsxTimelineState.chapterRole","sml.xlsxTimelineState.statePlacement","sml.xlsxTimelineState.selectionRange","sml.xlsxTimelineState.boundsRange","sml.xlsxTimelineState.rangeDateTimeType","sml.xlsxTimelineState.singleRangeFilterState","sml.xlsxTimelineState.pivotCacheIdLink","sml.xlsxTimelineState.timelineDataFlag","sml.xlsxTimelineState.sourceNameSemantics","sml.xlsxTimelineState.pivotTableAssociation","sml.xlsxTimelineState.olapUniquenessRule","sml.xlsxTimelineState.nativeUniquenessRule","sml.xlsxTimelineState.filterTypeAttribute","sml.xlsxTimelineState.timelinePivotFilterChild","sml.xlsxTimelineState.refreshVersionFields","sml.xlsxTimelineState.viewUsesCacheState","sml.xlsxTimelineState.cubeFunctionSelection","sml.xlsxTimelineState.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML timeline cache state

**What a viewer does with it:** read `CT_TimelineState` on the Timeline Cache part, translate `selection` and `bounds` ranges into pivot date filters, and keep every worksheet view bound to the same cache in sync.

## State shape

The cache part root carries a single required `state` element. Optional `selection` and required `bounds` are both `CT_TimelineRange` pairs (`startDate`, `endDate` as dateTimes). `pivotCacheId` must match a live pivot cache definition. `singleRangeFilterState` defaults to true and signals whether gaps between selected segments are allowed.

## Relationships

- **Pivot cache:** `timelineData` on the cache extension must be true on the cache that owns timeline state; view caches that are filtered by the timeline must keep `timelineData` false while sharing the same source.
- **Source column or hierarchy:** `sourceName` on the cache definition names either an OLAP key attribute or a native table column.
- **Pivot views:** `pivotTables` lists associated pivot views and non-worksheet charts; duplicates are invalid. OLAP and native modes each allow only one timeline cache per hierarchy or column, respectively.

## Filters and cube names

`filterType` stores the pivot date filter kind (for example between or equals). `timelinePivotFilter` appears only for filter types outside the standard between/equals/unknown set. The cache's defined name uses `#N/A` as its stored formula while OLAP cube functions still read the selection through the cache name.

`minimalRefreshVersion` and `lastRefreshVersion` gate refresh on host builds. Worksheet timelines match `CT_Timeline/@cache` to the cache definition `name` and always mirror that shared state.

## Viewer checklist

- Load state from the timeline cache part.
- Validate `pivotCacheId` and `sourceName` against workbook metadata.
- Apply selection to associated pivot tables and cube consumers.
- Repaint every view that references the same cache after changes.