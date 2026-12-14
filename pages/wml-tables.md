---
id: "wml/tables"
title: "Word tables (w:tbl)"
format: "OOXML WordprocessingML"
elements: ["w:tbl","w:tr","w:tc","w:tblGrid"]
facts: ["wml.tbl.children","wml.tblGrid.children","wml.gridCol.w","wml.tr.children","wml.tc.children","wml.tc.gridSpan","wml.tc.vMerge","wml.tc.vMerge.viewer","wml.tc.hMerge","wml.tc.tcW","wml.tbl.width.layout"]
tests: ["corpus/docx/t06-simple-table.docx","corpus/docx/t07-merge-span.docx","corpus/docx/t11-vmerge-omitted-val.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word tables

**What a viewer does with it:** lay out a rectangular grid of cells, honor merged regions, then flow paragraph content inside each visible cell.

## Shape

A table `w:tbl` starts with table properties (`w:tblPr`) and a `w:tblGrid` that lists logical columns via `w:gridCol` entries; both are required by the schema, but real producers sometimes leave them out, so tolerate their absence and derive the grid from the widest row. Each `w:gridCol` may carry a preferred width in twips (`w:w`). Rows `w:tr` follow, each with optional row-level overrides (`w:tblPrEx`), optional `w:trPr`, and `w:tc` cells.

Cells contain at least one block-level element (`w:p`, nested `w:tbl`, or `w:sdt`); render a cell with none as empty rather than failing. Cell properties `w:tcPr` describe width, horizontal span, and vertical merge state.

## Merged cells

`w:gridSpan` on `w:tcPr` states how many adjacent grid columns one cell covers (default 1).

Vertical merges use `w:vMerge`:

- `w:val="restart"` opens a vertical merge at this grid position.
- `w:val="continue"`—or an omitted `w:val` attribute (`<w:vMerge/>`)—continues the merge from the cell above. Continue cells still consume their `gridSpan` column slots in the grid, even though their body content is normally empty and skipped in layout.

Legacy `w:hMerge` uses the same pattern (`restart` opens, `continue` or omitted `w:val` continues); new files prefer `w:gridSpan`.

## Width hints

`w:tcW` pairs a magnitude (`w:w`) with a `w:type`: twips (`dxa`), `pct`, `auto`, or `nil`. When `w:type="pct"`, ECMA-376 5th edition accepts integer fiftieths of a percent (`5000` means `100%`) or `%`-suffixed strings. Together with `w:gridCol` widths these guide auto table layout; nested tables and merged cells can still defer exact pixel widths.

## Viewer checklist

- Build the column grid (`w:tblGrid` column count) before walking rows.
- Advance the row column cursor by each cell's `gridSpan` even for `vMerge continue` cells; skip only their body content, not their column slot count.
- Lay out nested `w:tbl` inside a cell as a separate grid.
