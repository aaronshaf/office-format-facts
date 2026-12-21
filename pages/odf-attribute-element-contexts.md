---
id: "odf/attribute-element-contexts"
title: "ODF attribute meanings that change with the host element"
format: "ODF 1.4 Schema"
elements: ["db:name","db:parameter-name-substitution","draw:display-name","number:style","number:textual","svg:height","table:cell-range-address"]
facts: ["odf.dbName.general","odf.dbName.columnsIndexesKeys","odf.dbName.componentsQueriesTables","odf.dbParameterNameSubstitution","odf.drawDisplayName","odf.numberStyle.general","odf.numberStyle.dateCalendarParts","odf.numberStyle.clockParts","odf.numberTextual","odf.svgHeight.charts","odf.svgHeight.drawingAndPlaceholders","odf.cellRangeAddress.charts","odf.cellRangeAddress.tables","odf.attrContexts.viewer"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF attribute-per-element contexts

**What a viewer does with it:** interpret `db:name`, `draw:display-name`, `number:style`, `svg:height`, and `table:cell-range-address` from the host element first—database object id, UI style label, short/long date-time token, length vs page-percent height, or chart vs table range—before indexing, formatting, or laying out.

## Database names and parameter placeholders

`db:name` (`string`, §18.2) is an identity token whose object type is the parent: `db:column` / `db:column-definition` (column), `db:index` / `db:index-column` (index), `db:key` / `db:key-column` (constraint; a non-primary `db:key` must carry a populated name), `db:component` / `db:component-collection` (form or report entry vs folder), `db:query` / `db:query-collection` (stored query vs folder), `db:table-definition` (schema table), `db:table-representation` (visible table; `db:catalog-name` and `db:schema-name` may be needed to fully qualify it), and `db:update-table` (writable query target).

On `db:driver-settings`, `db:parameter-name-substitution` is boolean (§18.3.3) defaulting to `true`: named SQL parameters become a `?` (U+003F) placeholder. `false` allows that rewrite but does not require it.

## Style display names and date/time `number:style`

`draw:display-name` (`string`, §18.2) is the UI label on `draw:fill-image`, `draw:gradient`, `draw:hatch`, `draw:marker`, `draw:opacity`, `draw:stroke-dash`, `svg:linearGradient`, and `svg:radialGradient`. When it is omitted, the UI reuses the internal `draw:name`; style lookup still keys off `draw:name`.

`number:style` is `short` or `long`. Those tokens follow the Part 3 per-element tables only when the enclosing `number:date-style` / `number:time-style` has `number:format-source=fixed` (the style default). Under `language`, locale from `number:language` and `number:country` (or the consumer default locale) supplies the meaning.

With `fixed`: `number:day` is 1–2 vs 2 digits; `number:day-of-week`, `number:era`, and `number:quarter` choose abbreviated vs full names; `number:year` is 2 vs 4 digits; `number:hours` / `number:minutes` / `number:seconds` pad to at least one vs two digits. `number:month` mixes name vs numeric width with `number:textual` (boolean, default `false` = numeric month; `true` = month name, using `number:calendar` on the same parent).

## Heights and cell ranges

`svg:height` is `length` (§18.3.19) except on `presentation:placeholder`, which also accepts `percent` of drawing-page height (§18.3.24). Chart hosts: overall `chart:chart` (omit to fill the host window), `chart:legend`, `chart:coordinate-region` positioning rectangle, and `chart:plot-area` including axis labels. Drawing hosts: `dr3d:scene` viewport; image-map `draw:area-polygon` / `draw:area-rectangle` and contour bounding boxes; `draw:fill-image` as an optional hint overridden by the linked image; shape bounding-box height, with `draw:circle` taking the smaller of width and height as radius and centering in the box; `office:annotation` matching `draw:caption`.

`table:cell-range-address` on `chart:categories` and `chart:domain` is `cellRangeAddressList` (§18.3.6): category labels (else `chart:data-source-has-labels` on `chart:plot-area`); bubble series X+Y; scatter X; surface domain[0]=Y then domain[1]=X when the series values occupy a 2-D block. `chart:plot-area` no longer carries this attribute. Table hosts use `cellRangeAddress` (§18.3.5): `table:highlighted-range`; `table:named-range` (relative addresses need `table:base-cell-address` and encode an offset from that base); `table:source-cell-range` (absolute, table-qualified; `$` / U+0024 markers may be dropped, and a `table:name` named-range must agree with the address).

## Viewer checklist

- Index `db:name` per host; require it on non-primary keys; qualify table representations with catalog/schema when present; default parameter substitution to `?`.
- Show `draw:display-name` in pickers; resolve graphic styles by `draw:name`.
- Apply `number:style` short/long tables only under `format-source=fixed`; default `number:textual` to false.
- Size charts, shapes, circles, fill-image hints, and presentation placeholders from the host-specific `svg:height` rule.
- Bind chart category/domain lists and table named/highlighted/source ranges from `table:cell-range-address` with the matching datatype.
