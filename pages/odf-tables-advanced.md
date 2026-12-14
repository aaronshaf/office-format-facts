---
id: "odf/tables-advanced"
title: "ODF table headers, row height attributes, border model, and nesting"
format: "OpenDocument Text"
elements: ["table:table-header-rows","fo:keep-together","style:row-height","style:min-row-height","fo:padding","table:border-model","table:table"]
facts: ["odf.tblHeaderRows","odf.tblKeepTogether","odf.tblRowHeight","odf.tblCellPadding","odf.tblBorderModel","odf.tblNested","odf.tblAdv.viewer"]
tests: ["corpus/odt/t25-advanced-tables.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF advanced table rules

**What a viewer does with it:** repeat `table:table-header-rows` on overflow pages, distinguish fixed vs minimum row heights, honor cell padding and collapsing border rules, and lay out nested tables cleanly inside cells.

## Headers and row sizing

ODF groups repeating header rows directly under `<table:table-header-rows>` rather than marking individual row flags. Row split prevention uses `fo:keep-together="always"` on `<style:table-row-properties>`.

Row height modes map to two separate attributes: `style:row-height` locks an exact height, whereas `style:min-row-height` sets a floor that still expands to fit cell paragraphs.

## Borders, padding, and nesting

`table:border-model` selects `collapsing` (shared borders across adjacent cells) vs `separating`. Inner padding (`fo:padding` or edge properties) lives on `<style:table-cell-properties>`. Nested tables appear directly inside `<table:table-cell>`.

## Viewer checklist

- Repeat rows wrapped in `table:table-header-rows` across every page spanned by the table.
- Treat `style:row-height` as fixed and `style:min-row-height` as minimum height.
- Collapse adjacent cell borders when `table:border-model` is `collapsing`.
