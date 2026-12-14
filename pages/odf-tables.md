---
id: "odf/tables"
title: "ODF tables"
format: "OpenDocument Text"
elements: ["table:table","table:table-row","table:table-cell"]
facts: ["odf.table.children","odf.table-cell.spans","odf.table-column.width"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF tables

**What a viewer does with it:** build a column grid from table-column definitions, place cells in rows, respect spanning attributes, then lay out paragraph content inside each cell.

## Shape

`table:table` may declare `table:table-column` elements (often with `table:number-columns-repeated`) and then `table:table-row` lines. Each row holds `table:table-cell` elements containing block content such as `text:p`.

Column widths are not inline on the cell: they come from the style referenced by `table:style-name` on the column (for example `style:column-width`).

## Spans

`table:number-columns-spanned` and `table:number-rows-spanned` default to 1. A cell with row span greater than one anchors the merge; following rows leave the covered column positions empty.

Repeated cells (`table:number-columns-repeated`) expand into multiple grid slots sharing the same cell payload.

## Viewer checklist

- Expand column repeats before assigning grid indices.
- Subtract covered slots from later rows when row spans are active.
- Allow nested `table:table` inside a cell.