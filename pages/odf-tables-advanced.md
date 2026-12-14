---
id: "odf/tables-advanced"
title: "ODF table headers, row height attributes, border model, and nesting"
format: "OpenDocument Text"
elements: ["table:table-header-rows","fo:keep-together","style:row-height","style:min-row-height","fo:padding","table:border-model","table:table"]
facts: ["odf.tblHeaderRows","odf.tblKeepTogether","odf.tblRowHeight","odf.tblCellPadding","odf.tblBorderModel","odf.tblNested","odf.tblAdv.viewer","odf.tblBorderModel.conflictAndBoxSizing","odf.tblRowHeight.optimalAuto","odf.tblSubTable.semantics","odf.tblTemplate.roles","odf.tblPagination.breaksAndKeep"]
tests: ["corpus/odt/t25-advanced-tables.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF advanced table rules

**What a viewer does with it:** repeat `table:table-header-rows` on overflow pages, enforce table/row pagination constraints, distinguish fixed vs minimum vs optimal row heights, resolve collapsing border conflicts under border-box sizing, evaluate table templates, and render nested tables or sub-tables.

## Headers, pagination, and row heights

`table:table-header-rows` groups contiguous header `table:table-row` children that repeat automatically at the top of continuation pages. On `style:table-row-properties`, `fo:keep-together="always"` prevents splitting a row across page or column breaks (`auto` permits breaks). On `style:table-properties`, `style:may-break-between-rows="false"` forbids page breaks inside the table (`true` permits inter-row breaks), alongside `fo:keep-with-next` (`auto`, `always`) and `fo:break-before`/`fo:break-after` (`auto`, `column`, `page`).

Row height resolution uses three controls: `style:row-height` locks a `positiveLength` fixed height, `style:min-row-height` sets a `nonNegativeLength` floor that grows for taller cell content, and `style:use-optimal-row-height` enables automatic recalculation from cell content (omitted height auto-sizes to the tallest cell).

## Borders, box sizing, templates, and nesting

`table:border-model` selects `collapsing` (adjacent cell borders merge into one shared stroke where the wider stroke wins and half its width sits inside each bordering cell) or `separating` (each cell renders interior borders independently with border gaps). Column widths and row heights follow border-box sizing—encompassing border strokes and cell `fo:padding*` on `style:table-cell-properties`—with column widths summing to the table width.

`table:table` activates `table:table-template` styling via `table:template-name` and `table:use-*-styles` boolean toggles, applying roles in priority order: `table:first-column`, `table:last-column`, `table:first-row`, `table:last-row`, `table:even-rows` / `table:odd-rows`, `table:even-columns` / `table:odd-columns`, and `table:body`.

Nested `table:table` elements sit inside `table:table-cell`. With `table:is-sub-table="false"` (default), the nested table renders independently inside parent cell padding. With `table:is-sub-table="true"`, it must be the sole child of the host cell with zero sibling blocks—filling the entire host cell, merging outer borders into the host cell borders, and ignoring standalone table style.

## Viewer checklist

- Repeat `table:table-header-rows` children across overflow pages and honor `fo:keep-together` / `style:may-break-between-rows`.
- Treat `style:row-height` as fixed and `style:min-row-height` as a minimum floor (auto-sizing when omitted or `style:use-optimal-row-height` applies).
- Resolve wider-wins border conflicts under `table:border-model="collapsing"` and handle `table:is-sub-table` sole-child cell merging.
