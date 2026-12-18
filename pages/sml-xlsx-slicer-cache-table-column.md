---
id: "sml/xlsx-slicer-cache-table-column"
title: "SpreadsheetML slicer cache to Table column (MS-XLSX §2.3.2.1.3, §2.3.2.1.5)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["slicerCacheDefinition", "extLst", "tableSlicerCache", "tableId", "column", "sortOrder", "customListSort", "crossFilter"]
facts: ["sml.xlsxSlicerTbl.chapterRole","sml.xlsxSlicerTbl.associationRule","sml.xlsxSlicerTbl.sourceChoice","sml.xlsxSlicerTbl.extensionHome","sml.xlsxSlicerTbl.attributeSet","sml.xlsxSlicerTbl.idValueSpace","sml.xlsxSlicerTbl.tableIdBinding","sml.xlsxSlicerTbl.columnIdBinding","sml.xlsxSlicerTbl.columnMustBelongToTable","sml.xlsxSlicerTbl.manyCachesPerTable","sml.xlsxSlicerTbl.distinctValueItems","sml.xlsxSlicerTbl.sortOrderDefault","sml.xlsxSlicerTbl.sortOrderEnum","sml.xlsxSlicerTbl.customListSortDefault","sml.xlsxSlicerTbl.customListSortMeaning","sml.xlsxSlicerTbl.crossFilterDefaultTable","sml.xlsxSlicerTbl.crossFilterValuesTable","sml.xlsxSlicerTbl.sortingAttributesMeaning","sml.xlsxSlicerTbl.loadOrderTableIds","sml.xlsxSlicerTbl.viewerChecklist"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML slicer cache to Table column

**What a viewer does with it:** when a slicer cache's definition carries a table extension record, bind the slicer to the named Table column, build its items from that column's distinct values, and apply the three optional display attributes with their defaults.

## Where the binding lives

- The table record is a child of the `extLst` on `slicerCacheDefinition`, in the 2010 spreadsheet extension namespace.
- Its presence marks the cache as table-sourced. The cache then has no pivot-cache reference to follow.
- Several slicer caches may point at the same Table.

## Attributes

| Attribute | Required | Type | Default | Notes |
|-----------|----------|------|---------|-------|
| `tableId` | yes | unsigned integer | — | Must equal the `id` of a workbook Table |
| `column` | yes | unsigned integer | — | Must equal the `id` of a `tableColumn` inside that Table |
| `sortOrder` | no | `ascending` / `descending` | `ascending` | Item order in the slicer |
| `customListSort` | no | boolean | `true` | Whether custom lists order items |
| `crossFilter` | no | cross-filter token | `showItemsWithDataAtTop` | Display of items without data after cross filtering |

The only permitted child is an optional `extLst`.

## Resolution order

1. Find the table extension child under the slicer cache's `extLst`.
2. Resolve the Table by `tableId` against Table `id` values.
3. Resolve the column by `column` against that Table's `tableColumn` ids. A column id that belongs to another Table does not satisfy the binding.
4. Build items as the distinct values of that column.
5. Apply defaults for any omitted optional attribute.

Resolve these bindings after every Table part is parsed.

## Items

Items are distinct values of the bound column, so repeated cell values produce one item each. `sortOrder`, `customListSort`, and `crossFilter` shape ordering and display; they do not decide which rows the Table contains.

## Shared vocabulary

- `sortOrder` uses the same two tokens as the non-OLAP tabular branch.
- `crossFilter` uses the shared cross-filter token set. Its meaning and the tabular default are covered in `sml-xlsx-slicer-cross-filtering`.
- Pivot-view targets for a slicer cache are described in `sml-xlsx-slicer-cache-pivot-view`; a table-sourced cache is not wired through that group.
- Which consumers a slicer may drive, including tables, is covered in `sml-xlsx-slicers-cube-functions`.
- Workbook-level extension identifiers that register the table record are listed in `sml-xlsx-part-extensions-registry`.

## Viewer checklist

- Detect the table extension child and do not look for a pivot cache reference.
- Resolve Table and column by id, not by header text.
- Default `sortOrder` to ascending, `customListSort` to true, and `crossFilter` to `showItemsWithDataAtTop` when omitted.
- Collect every table-sourced cache that names the same Table.
- Build distinct items from the bound column and push selection state onto those items.
