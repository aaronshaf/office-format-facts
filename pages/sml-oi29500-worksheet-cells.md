---
id: "sml/oi29500-worksheet-cells"
title: "SpreadsheetML worksheet cells: MS-OI29500 notes for Excel behaviour (Part 1 §18.3.1)"
format: "Office Open XML SpreadsheetML (worksheet part)"
elements: ["worksheet","anchor","c","cellSmartTag","col","f","hyperlink","ignoredError","ignoredErrors","is","mergeCells","mergeCell","pane","row","selection","sheetFormatPr","sheetPr","sheetView","sheetViews","tabColor","v","conditionalFormatting","drawingHF"]
facts: ["sml.oi29500WorksheetCells.anchorMoveSizeAndZOrder","sml.oi29500WorksheetCells.cellRefStyleAndMetadata","sml.oi29500WorksheetCells.cellSmartTagType","sml.oi29500WorksheetCells.colWidthBoundsAndFormula","sml.oi29500WorksheetCells.formulaDataTableGeometry","sml.oi29500WorksheetCells.formulaSharedArrayFlags","sml.oi29500WorksheetCells.hyperlinkStringLimits","sml.oi29500WorksheetCells.ignoredErrorCaps","sml.oi29500WorksheetCells.inlineRichTextCaps","sml.oi29500WorksheetCells.mergeCellOccurrenceCap","sml.oi29500WorksheetCells.paneSplitAttributes","sml.oi29500WorksheetCells.rowIndexStyleOutline","sml.oi29500WorksheetCells.selectionActiveCell","sml.oi29500WorksheetCells.sheetFormatPrWidths","sml.oi29500WorksheetCells.sheetPrCodeNameAndSync","sml.oi29500WorksheetCells.sheetViewColorAndCount","sml.oi29500WorksheetCells.tabColorTypeChoice","sml.oi29500WorksheetCells.cellValueTypeAndLength","sml.oi29500WorksheetCells.worksheetChildLimits"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML worksheet cells and views

**What a viewer does with it:** place cells with Excel's implicit-ref and index rules, decode `v` by type, honor the data-table and shared-formula flags, and apply the numeric caps Excel uses on rows, columns, views, and merges.

## Cells, columns, and rows

A missing `c/@r` puts the cell in the next column after the previous `c` of that row, or in column 1 if it is the first `c`. `s` is a 0 through 65490 index into `cellXfs`. Both `cm` and `vm` are 1-based indexes into the metadata part's `cellMetadata` list and must stay below 2147483648. A `cellSmartTag` type runs from 0 through 32768 and must also exist in the workbook's `smartTagTypes` catalog.

Column `min` and `max` are 1 through 16384, `width` is 0 through 255, `style` is 0 through 65429, and `outlineLevel` is at most 7. Stored width is not a raw character count: Excel multiplies character count by the Normal font's widest digit, adds padding, snaps up onto an 8-pixel boundary, and converts back into 1/256-character units. Row `r` is 1 through 1048576 in nondecreasing order, row `outlineLevel` is 0 through 7, and row `s` is 0 through 65490.

## Formulas, inline text, and values

A data-table input cell must sit outside `ref`, the master row, and the master column unless `del1` marks it deleted. For a two-way table the corner cell is also forbidden unless the matching delete flag is set, and `del2` applies only to two-way tables. The master cell is the northwest corner of `ref`; the master column is the column to its left, the master row the row above it, and the corner cell one step up and left of the master.

`bx` is always false. Array formulas are marked by `t="array"`; `aca` is ignored otherwise. `si` is required when `t` is `shared`. Data tables refresh from `calcPr/@calcMode`. Inline `is` runs and phonetic runs are each capped at 32767. `v` itself is at most 32767 characters: strings are 0-based shared-string indexes, numbers are textual doubles, booleans are 1 or 0, errors are the seven standard tokens, and a formula cell stores its last computed result. Inline strings live under `is`. Date-typed `v` accepts only a subset of ISO 8601 layouts. Both `f` and `v` honor `xml:space`.

## Hyperlinks, merges, and ignored errors

Hyperlink `location` and `display` are 0 through 2084 characters; `tooltip` is at most 255. `ignoredErrors` holds at most 9 `ignoredError` children, each with at most 2147483647 `sqref` items. `mergeCell` children are capped at 4294967294. `conditionalFormatting` children are capped at 2147483647, and `drawingHF` on the worksheet is skipped.

## Views, panes, and sheet properties

`topLeftCell` may be omitted only while the pane `state` is `split`. Under `customSheetView`, `xSplit` is a column count and `ySplit` a row count regardless of freeze. `xSplit` is the vertical divider (left pane columns) and `ySplit` the horizontal divider (top pane rows). A `sheetView` pane cannot use a zero split. Selection `activeCell` defaults to `A1`, and `activeCellId` is at most 8191.

`sheetFormatPr` outline levels are 0 through 7, `baseColWidth` is at most 255, and `defaultColWidth` is below 65536. `syncRef` is a cell reference only when a sync axis is on. `codeName` is a 31-character identifier and is accepted on worksheet (and chart-sheet) `sheetPr`, not on every schema parent. `sheetView/@colorId` is at most 64 and tints gridlines only. `sheetViews` may hold at most 2147483647 `sheetView` children. `tabColor` takes exactly one of `auto`, `indexed`, `rgb`, or `theme`; missing `auto` is false, and `theme` is a 0-based `clrScheme` index. A drawing object's `anchor` cannot combine size-with-cells with move-with-cells off, and `z-order` on `anchor` is ignored.

## Viewer checklist

- Advance omitted `c/@r` column-by-column, resolve `s` from `cellXfs`, and treat `cm`/`vm` as 1-based metadata indexes.
- Decode column width with the padded digit-width formula, and keep row `r` nondecreasing in 1 through 1048576.
- Keep data-table inputs outside `ref` and the master row/column (and the corner cell for two-way tables).
- Require `si` on shared formulas, ignore `aca` unless `t` is `array`, and decode `v` by cell type with a 32767-character cap.
- Default missing `activeCell` to `A1`, treat `xSplit` as the vertical divider, and skip `drawingHF`.
- Use a single `tabColor` type and apply `colorId` only to gridlines.
