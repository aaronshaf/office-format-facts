---
id: "odf/tables"
title: "ODF tables"
format: "OpenDocument Text"
elements: ["table:table","table:table-row","table:table-cell","table:covered-table-cell"]
facts: ["odf.table.ns","odf.table.children","odf.table-column.attrs","odf.table-row.children","odf.table-cell.attrs","odf.table-cell.spans","odf.table-column.width","odf.table-cell.content"]
tests: ["corpus/odt/t06-simple-table.odt","corpus/odt/t07-merge-span.odt","corpus/odt/t11-vmerge-omitted-val.odt"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF tables

**What a viewer does with it:** build a column grid from table-column definitions, place cells and covered-cell placeholders in rows, respect spanning attributes, then lay out paragraph content inside each cell.

## Shape

`table:table` emits two ordered groups: column declarations (`table:table-header-columns`, `table:table-columns`, `table:table-column-group`, or `table:table-column`) followed by row declarations (`table:table-header-rows`, `table:table-rows`, `table:table-row-group`, or `table:table-row`). Each row holds `table:table-cell` and `table:covered-table-cell` elements; cells hold block content such as `text:p`, `text:h`, nested `table:table`, `draw:frame`, or `office:annotation`.

Column widths are not inline on the cell: they come from the style referenced by `table:style-name` on `table:table-column` (`style:column-width` or `style:rel-column-width`). Repeated columns share the same style.

## Spans and covered cells

`table:number-columns-spanned` and `table:number-rows-spanned` default to 1. Spanned column and row slots must be explicitly occupied by `<table:covered-table-cell>` elements inside `<table:table-row>`, rather than omitted from the row grid.

Repeated cells (`table:number-columns-repeated`) expand into multiple grid slots sharing the same cell payload.

## Viewer checklist

- Expand `table:number-columns-repeated` on columns and cells before assigning grid indices.
- Advance the row column cursor across `<table:covered-table-cell>` elements without rendering duplicate content for covered slots.
- Allow nested `table:table` inside a cell.
