---
id: "sml/xlsx-slicer-cache-pivot-view"
title: "SpreadsheetML slicer cache to PivotTable view (MS-XLSX §2.3.2.1.4)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["slicerCacheDefinition", "pivotTables", "pivotTable", "sourceName", "tabId", "name"]
facts: ["sml.xlsxSlicerPv.chapterRole","sml.xlsxSlicerPv.containerPlacement","sml.xlsxSlicerPv.optionalAssociation","sml.xlsxSlicerPv.groupCardinality","sml.xlsxSlicerPv.noDuplicateTargets","sml.xlsxSlicerPv.entryAttributes","sml.xlsxSlicerPv.tabIdSheetIdMatch","sml.xlsxSlicerPv.tabIdIgnoredForNonWorksheet","sml.xlsxSlicerPv.nameMatchesDefinition","sml.xlsxSlicerPv.definitionCreatedVersion","sml.xlsxSlicerPv.showCalcMbrsUniform","sml.xlsxSlicerPv.calculatedMembersInFiltersUniform","sml.xlsxSlicerPv.sourceNameNonOlapField","sml.xlsxSlicerPv.includeNewItemsUniform","sml.xlsxSlicerPv.sourceNameOlapHierarchy","sml.xlsxSlicerPv.olapHierarchyFlags","sml.xlsxSlicerPv.slicerDataByBranch","sml.xlsxSlicerPv.olapViewCacheIsolation","sml.xlsxSlicerPv.olapOneCachePerHierarchyPerView","sml.xlsxSlicerPv.fanoutToAllTargets","sml.xlsxSlicerPv.loadOrder"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML slicer cache to PivotTable view

**What a viewer does with it:** read the `pivotTables` group under `slicerCacheDefinition`, resolve each `pivotTable` entry to a worksheet PivotTable or a Non-Worksheet chart pivot, check the cache-to-pivot wiring, and then push the slicer's selection into every resolved target.

## Group shape

- `pivotTables` is optional, at most one per slicer cache, and precedes `data` in schema order.
- When present it holds one or more `pivotTable` entries; an empty group is invalid, so omit it instead.
- The same target must not appear twice in one group.
- Each entry is empty and carries exactly two required attributes: `tabId` (unsigned integer) and `name` (string).

## Resolving a target

| Target kind | `tabId` | Lookup |
|-------------|---------|--------|
| Worksheet PivotTable | Must equal the `sheetId` of a workbook sheet | `name` must match a `pivotTableDefinition` on that sheet |
| Non-Worksheet PivotTable (including chart-only) | Ignored by readers | Resolved by `name` alone |

Load workbook sheets and pivot definitions before this pass, because both lookups depend on them. The pivot definition named by an entry must declare `createdVersion` of at least 3.

## Consistency across a group

- Every named definition shares one `showCalcMbrs` value.
- Every named definition shares one `calculatedMembersInFilters` value.
- Any disagreement on either flag marks the package as inconsistent.

## Source-field and hierarchy rules

For a **non-OLAP** cache, `sourceName` names a cache field whose `serverField` is false, and the included cache fields must agree on `includeNewItemsInFilter`.

For an **OLAP** cache, `sourceName` is the `uniqueName` of a cache hierarchy in the OLAP pivot cache. That hierarchy must not be a measure, a set, or the measures hierarchy, and the pivot hierarchy at the same index must keep `includeNewItemsInFilter` false.

## Pivot-cache wiring

- An OLAP slicer cache's pivot cache has `slicerData` true; a tabular slicer cache's pivot cache has it false.
- For OLAP slicers driving OLAP views, each view's pivot cache uses the same OLAP connection, belongs to no slicer cache, and has `slicerData` false.
- An OLAP view takes at most one slicer cache per OLAP hierarchy.

## Selection fan-out

A selection change is applied to every target in the group, not just the view on screen. Walk the full `pivotTables` list each time.

## Cross-links (not restated here)

These rules sit in neighbouring fact sets; the facts above cover the rest of §2.3.2.1.4 and §2.6.70–§2.6.73.

- Manual-filter conversion for OLAP and non-OLAP targets: `sml.xlsxNwpDep.slicerOlapManualFilter` and `sml.xlsxNwpDep.slicerNativeManualFilter` in `sml-xlsx-non-worksheet-pivot-chart-slicer-deps`.
- Non-OLAP cache and view must share one pivot cache: `sml.xlsxNwpDep.slicerCachePivotMatch` in the same set.
- Workbook-wide OLAP hierarchy cap and the OLAP-only rule for chart targets: `sml.xlsxNwpDep.slicerOlapHierarchyCap` and `sml.xlsxNwpDep.slicerChartOlapSource` in the same set. The per-view rule above is the narrower §2.3.2.1.4 statement.
- Cross-filter `nd` and `crossFilter` display behaviour: `sml-xlsx-slicer-cross-filtering`.
- Worked XML for a native PivotTable slicer: `sml-xlsx-slicer-structure-examples`.
- Table-sourced slicers, which do not use this group: `sml-xlsx-slicer-cache-table-column`.

## Viewer checklist

- Resolve sheets and pivot definitions first, then `pivotTables` entries.
- Apply the tabId, name, createdVersion, and flag-agreement checks per target.
- Check `slicerData` and cache identity for OLAP and non-OLAP wiring.
- On every selection change, update all resolved targets.
