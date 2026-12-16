---
id: "wml/tables"
title: "Word tables (w:tbl)"
format: "OOXML WordprocessingML"
elements: ["w:tbl","w:tr","w:tc","w:tblGrid"]
facts: ["wml.tbl.children","wml.tblGrid.children","wml.gridCol.w","wml.tr.children","wml.tc.children","wml.tc.gridSpan","wml.tc.vMerge","wml.tc.vMerge.viewer","wml.tc.hMerge","wml.tc.tcW","wml.tbl.tblWAndAlign","wml.tr.gridBeforeAfter","wml.tbl.width.layout","wml.tbl.absoluteWidthOverflow","wml.tbl.tblIndOverrideAndSigned","wml.tbl.tblWAutoOverridesStyle"]
tests: ["corpus/docx/t06-simple-table.docx","corpus/docx/t07-merge-span.docx","corpus/docx/t11-vmerge-omitted-val.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word tables

**What a viewer does with it:** lay out a rectangular grid of cells, honor skipped leading/trailing columns and merged regions, then flow paragraph content inside each visible cell.

## Shape

A table `w:tbl` sequences table properties (`w:tblPr`), a column grid (`w:tblGrid`), and zero or more row entries (`w:tr` or row-level `w:sdt`). Although the schema requires both `w:tblPr` and `w:tblGrid`, real producers sometimes omit them; tolerate their absence and derive the grid from the widest row. Inside `w:tblGrid`, zero or more `w:gridCol` elements precede an optional `w:tblGridChange`, and each `w:gridCol` may carry a preferred `w:w` (`ST_MeasurementOrPercent`: twips integer or unit-suffixed length; absence leaves width to layout).

Each `w:tr` sequences optional row-level table property exceptions (`w:tblPrEx`), optional row properties (`w:trPr`), and zero or more cell entries (`w:tc` or cell-level `w:sdt`). Cells (`w:tc`) contain optional `w:tcPr` followed by at least one block element (`w:p`, nested `w:tbl`, or `w:sdt`); tolerate cells lacking blocks and render them as empty.

## Merged cells and skipped grid slots

`w:gridSpan/@w:val` on `w:tcPr` states how many adjacent grid columns a cell covers (default `1`). Row properties (`w:trPr`) can also skip grid columns via `w:gridBefore` (leading columns before the first `w:tc`, default `0`) and `w:gridAfter` (trailing columns left unallocated after the last `w:tc`, default `0`), optionally sized with `w:wBefore` and `w:wAfter` (`CT_TblWidth`).

Vertical merges use `w:tcPr/w:vMerge`:

- `w:val="restart"` opens a vertical merge at this grid position.
- `w:val="continue"`—or an omitted `w:val` attribute (`<w:vMerge/>`)—continues the merge from the cell above. Continue cells occupy their `gridSpan` column slots in the grid even though their body content is normally empty and skipped while laying out a single spanning cell height across rows.

Legacy `w:hMerge` uses the same `restart` / `continue` (or omitted `w:val`) pattern; prefer `w:gridSpan` for new files.

## Table and cell widths and alignment

On `w:tblPr`, `w:tblW` specifies preferred table width (`CT_TblWidth`: `w:type` in `auto`, `dxa`, `pct`, `nil`), `w:tblInd` sets the leading-edge table indent (`CT_TblWidth`), `w:jc` aligns the table (`start`, `center`, `end`, `left`, `right`), and `w:tblCellSpacing` (`CT_TblWidth`) sets the inter-cell gap (`0` or `nil` collapses cell borders). `w:tblInd` is signed (allowing negative twip offsets), and an explicit `w:tblInd` with `w:w="0"` cancels an inherited table-style indent (distinct from omitting `w:tblInd`). Likewise, a direct `w:tblW` with `w:type="auto"` overrides and must not inherit a `w:tblStyle` `w:tblW` (`dxa` or `pct`). In paginated layout, fixed-width tables with an explicit absolute `w:tblW` (`w:type="dxa"`) honor that dimension and overflow into the right margin when wider than the text column rather than clamping to `100%`.

`w:tcPr/w:tcW` pairs `w:w` (`ST_MeasurementOrPercent`) with `w:type` (`auto`, `dxa`, `pct`, `nil`). `dxa` values are twips, while `pct` accepts integer fiftieths of a percent (`5000 = 100%`) or `%`-suffixed strings. Together with `w:gridCol` widths, these guide auto-layout, though nested tables and merged cells can defer exact pixel assignment.

## Viewer checklist

- Build the column grid (`w:tblGrid` column count, or widest row fallback) before walking rows.
- Advance the row column cursor by `w:gridBefore` before the first `w:tc` and by each cell's `w:gridSpan` even on `vMerge` continue cells; skip only their body content, not their column slot count.
- Lay out nested `w:tbl` inside a cell as a separate grid.
- Treat explicit `w:tblInd w:w="0"` and direct `w:tblW w:type="auto"` as overriding inherited `w:tblStyle` indents and widths.
