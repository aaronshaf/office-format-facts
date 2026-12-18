---
id: "sml/xlsx-slicer-cache-table-column"
title: "SpreadsheetML table-column slicer caches (MS-XLSX §2.3.2.1.5)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["tableSlicerCache", "tableId", "column", "sortOrder", "crossFilter"]
facts: ["sml.xlsxSlicerTbl.chapterRole","sml.xlsxSlicerTbl.tableSourceMarker","sml.xlsxSlicerTbl.extensionPlacement","sml.xlsxSlicerTbl.tableIdBinding","sml.xlsxSlicerTbl.columnIdBinding","sml.xlsxSlicerTbl.multipleCachesPerTable","sml.xlsxSlicerTbl.sortOrderDefault","sml.xlsxSlicerTbl.customListSortDefault","sml.xlsxSlicerTbl.crossFilterDefault","sml.xlsxSlicerTbl.sortOrderOptions","sml.xlsxSlicerTbl.crossFilterOptions","sml.xlsxSlicerTbl.customListSortFalse","sml.xlsxSlicerTbl.extLstChild","sml.xlsxSlicerTbl.vocabNamespace","sml.xlsxSlicerTbl.distinctColumnValues","sml.xlsxSlicerTbl.pivotTablesStillApply","sml.xlsxSlicerTbl.dataChildContrast","sml.xlsxSlicerTbl.columnVersusTableSection","sml.xlsxSlicerTbl.globalElementName","sml.xlsxSlicerTbl.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML table-column slicer caches

**What a viewer does with it:** when a slicer cache part carries `tableSlicerCache` metadata, bind to a structured table column, build distinct-value slicer items from that column, and honor sort and cross-filter attributes.

## Table binding

The `tableSlicerCache` extension marks table-backed source data. `tableId` must match a live table element; `column` must match a `tableColumn` id inside that table. Several slicer caches may reference the same table on different columns.

The table relationship clause identifies the hosting table; the column clause narrows the binding to one column id.

## Sorting and cross-filter display

`sortOrder` defaults to ascending. `customListSort` defaults to allowing custom list ordering unless set false. `crossFilter` defaults to showing items with data at the top.

Supported sort modes include ascending and descending variants, alpha sorts, and natural sorts. Cross-filter display may also keep no-data items visible, push data items to the bottom, or hide cross-filter indicators entirely.

## Source mode contrast

OLAP items live under `data/olap`; pivot-linked tabular items live under `data/tabular`. Table caches declare the column source through `tableSlicerCache` in the extension list instead of those branches.

A table cache may still list `pivotTables` targets; when it does, apply the pivot-view association rules after building column items.

## Viewer checklist

Locate the extension, validate table and column ids, enumerate column values, order items per `sortOrder` and custom lists, then apply cross-filter ordering. Finally, propagate selection to any declared pivot targets.