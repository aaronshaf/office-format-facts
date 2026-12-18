---
id: "sml/xlsx-pivotvalues-server-formatting"
title: "SpreadsheetML PivotValues and server formatting (MS-XLSX §2.3.4, §2.6.133–§2.6.136)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["pivotTableData", "CT_PivotTableData", "pivotRow", "CT_PivotRow", "c", "CT_PivotValueCell", "v", "x", "CT_PivotValueCellExtra", "pivotTableServerFormats", "CT_PivotTableServerFormats", "serverFormat", "rowItems", "colItems"]
facts: ["sml.xlsxPivotVal.chapterRole","sml.xlsxPivotVal.dataSourceByKind","sml.xlsxPivotVal.nwpOnlyElements","sml.xlsxPivotVal.cellTwoAspects","sml.xlsxPivotVal.valueKinds","sml.xlsxPivotVal.formattingRole","sml.xlsxPivotVal.pivotTableDataShape","sml.xlsxPivotVal.rowCountBinding","sml.xlsxPivotVal.columnCountBinding","sml.xlsxPivotVal.cacheIdBinding","sml.xlsxPivotVal.pivotRowShape","sml.xlsxPivotVal.rowIndexRange","sml.xlsxPivotVal.cellShape","sml.xlsxPivotVal.cellColumnIndexRange","sml.xlsxPivotVal.cellTypeDefault","sml.xlsxPivotVal.extraAttributes","sml.xlsxPivotVal.formatIndexRange","sml.xlsxPivotVal.formatIndexBoundaryCaveat","sml.xlsxPivotVal.serverFormatsShape","sml.xlsxPivotVal.extLstPlacement"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML PivotValues and server formatting

**What a viewer does with it:** take the PivotValues grid from the right source for the pivot's kind, check that its dimensions agree with the row items, column items, and OLAP cache, then decode each cell's value and apply its optional server formatting through the pivot's server-format list.

## Where the grid comes from

PivotValues is the grid of data-area values. For a Non-Worksheet PivotTable the grid is the `pivotTableData` extension element. For a worksheet PivotTable it is the worksheet cells at the pivot's location. The `pivotTableData` and `pivotTableServerFormats` elements must not appear on a worksheet pivot. A Non-Worksheet pivot is named through `pivotTableReference`, and both data elements sit in the pivot definition's extension list, so a reader that does not recognise them can skip them.

## Grid shape and bindings

`CT_PivotTableData` has one or more `pivotRow` children and three required unsigned attributes:

- `rowCount` equals the `count` of the `rowItems` collection in the same pivot definition, and the number of `pivotRow` children.
- `columnCount` equals each `pivotRow`'s `count`, and the `count` of `colItems`.
- `cacheId` names an OLAP PivotCache. That cache must be extended with a matching pivot cache definition and with a cache-id-version record.

Each `pivotRow` carries one or more cells, a `count` no larger than `columnCount`, and an optional `r` row index that must fall inside `rowCount`.

## Cells, values, and formatting

Each `c` element is a `CT_PivotValueCell` with a required `v` text child and an optional `x` child. The optional `i` attribute gives the column position, which must fall inside `columnCount`. The `t` attribute gives the cell type and defaults to number when absent. The value kinds named in the value clause are number, string, error, and date; the typed-cell enumeration in §2.7.26 also includes boolean and blank, so decode by `t`.

Server formatting lives in the `x` child. It has an optional `in` index into the pivot's server-format list, optional background and foreground colours as hexadecimal RGB values, and four Boolean flags (italic, underline, strikethrough, bold). Each flag defaults to false, so only a true flag turns a style on.

## Server-format list

`pivotTableServerFormats` holds one or more numeric format records and a `count` equal to the number of records. The list must stay under 2^31 entries. The `in` index is stated as lying between zero and `count`. Because the list is zero-based, the usable entries run up to `count` minus one, so treat an index equal to `count` as out of range and render that cell without the format.

## Relation to other sets

The typed-cell enumeration (`ST_SXVCellType`) and the non-worksheet grid overview are covered in `sml.xlsxExt.nonWorksheetPivotValues` in the slicers, timelines, and sheet-views set. This page adds the schema-level bounds and the formatting path.

## Viewer checklist

- Choose the grid source by pivot kind; never read `pivotTableData` for a worksheet pivot.
- Check `rowCount`, `columnCount`, and `cacheId` before indexing.
- Validate each `r` and `i` against the grid bounds; reject out-of-range values rather than clamping them.
- Decode `v` by `t`, defaulting `t` to number.
- Apply formatting only from true flags and only for `in` values strictly below the list `count`.
- Keep the value path and the formatting path separate in the model.
