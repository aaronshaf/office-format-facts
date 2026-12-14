---
id: "wml/tables"
title: "Word tables (w:tbl)"
format: "OOXML WordprocessingML"
elements: ["w:tbl","w:tr","w:tc","w:tblGrid"]
facts: ["wml.tbl.children","wml.gridCol.w","wml.tc.gridSpan","wml.tc.vMerge","wml.tc.tcW"]
tests: ["corpus/docx/t06-simple-table.docx","corpus/docx/t07-merge-span.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word tables

**What a viewer does with it:** lay out a rectangular grid of cells, honor merged regions, then flow paragraph content inside each visible cell.

## Shape

A table `w:tbl` starts with optional table properties and an optional `w:tblGrid` that lists logical columns via `w:gridCol` entries. Each `w:gridCol` may carry a preferred width in twips (`w:w`). Rows `w:tr` follow; each row holds `w:tc` cells.

Cells contain block-level material (mostly `w:p`, but nested tables are allowed). Cell properties `w:tcPr` describe width, horizontal span, and vertical merge state.

## Merged cells

`w:gridSpan` on `w:tcPr` states how many adjacent grid columns one cell covers (default 1).

Vertical merges use `w:vMerge`:

- `restart` (or absent value) opens a merge at this grid position.
- `continue` marks placeholder cells covered by the merge anchor above. They still exist in the XML but normally hold no visible body text for layout.

Legacy `w:hMerge` uses the same restart/continue pattern for horizontal merges; new files prefer `w:gridSpan`.

## Width hints

`w:tcW` pairs a magnitude with a type: twips (`dxa`), percent, `auto`, or `nil`. Together with `w:tblGrid` widths these guide auto table layout; exact pixel widths may still depend on the viewer and available space.

## Viewer checklist

- Build the column grid (`tblGrid` column count) before walking rows.
- When counting occupied columns in a row, multiply each cell by its `gridSpan` and skip `vMerge continue` slots for content (they still consume grid space).
- Lay out nested `w:tbl` inside a cell as a separate grid.