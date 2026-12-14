---
id: "odf/tables"
title: "ODF tables"
format: "OpenDocument Text"
elements: ["table:table","table:table-row","table:table-cell","table:covered-table-cell"]
facts: ["odf.table.ns","odf.table.children","odf.table-column.attrs","odf.table-row.children","odf.table-cell.attrs","odf.table-cell.spans","odf.table-column.width","odf.table-cell.content","odf.table.columnRepeatAndDefaults","odf.table.headerRowsAndGroups","odf.table.styleProperties","odf.table-cell.styleProperties"]
tests: ["corpus/odt/t06-simple-table.odt","corpus/odt/t07-merge-span.odt","corpus/odt/t11-vmerge-omitted-val.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF tables

**What a viewer does with it:** build a column grid from column declarations and repeat counts, place cells and explicit covered-cell placeholders in rows, resolve cell style fallbacks, and lay out cell content and styles.

## Shape, groups, and column widths

In the `table` namespace (`urn:oasis:names:tc:opendocument:xmlns:table:1.0`), `table:table` emits column declarations (`table:table-header-columns`, `table:table-columns`, `table:table-column-group`, `table:table-column`) before row declarations (`table:table-header-rows`, `table:table-rows`, `table:table-row-group`, `table:table-row`). A table holds at most one `table:table-header-rows` (plus an optional one per row group), and `table:display` toggles visibility on row or column groups.

`table:table-column` carries `table:style-name`, `table:number-columns-repeated`, `table:default-cell-style-name`, `table:visibility`, and `xml:id`. Column width comes from the column style (`style:column-width` or `style:rel-column-width`), shared across repeated columns. Each `table:table-row` holds `table:table-cell` and `table:covered-table-cell` children; cells hold `text:p`, `text:h`, nested `table:table`, `draw:frame`, or `office:annotation`, alongside attributes for styling, spans, repeats, `table:formula`, `table:protected`, and `office:value-type` / typed value attributes.

## Spans, repeats, and style properties

`table:number-columns-spanned` and `table:number-rows-spanned` default to `1`. Spanned column and row slots must be explicitly occupied by `<table:covered-table-cell>` elements in `<table:table-row>`, not omitted. Column, row, and cell repeat counts (`table:number-columns-repeated`, `table:number-rows-repeated`) default to `1`, though merged cells and vertically merged rows cannot collapse into repeat counts. Default cell styles resolve as explicit cell `table:style-name` > row `table:default-cell-style-name` > column `table:default-cell-style-name`.

`style:table-properties` defines `style:width` (`positiveLength`), `style:rel-width` (percent), `table:align` (`left`, `center`, `right`, `margins`), `table:border-model` (`collapsing`, `separating`), `fo:margin-*`, and `style:writing-mode`. `style:table-cell-properties` sets `fo:padding*`, `fo:border*`, `style:diagonal-bl-tr`, `style:diagonal-tl-br`, `style:vertical-align` (`top`, `middle`, `bottom`, `automatic`), `fo:background-color`, `fo:wrap-option`, and `style:shrink-to-fit`.

## Viewer checklist

- Expand `table:number-columns-repeated` and `table:number-rows-repeated` before assigning grid coordinates, and resolve cell style fallbacks (`cell > row > column`).
- Advance the row column cursor across `<table:covered-table-cell>` placeholders without painting duplicate content.
- Honor `style:table-properties` and `style:table-cell-properties` sizing, alignment, borders, and nested `table:table` blocks.
