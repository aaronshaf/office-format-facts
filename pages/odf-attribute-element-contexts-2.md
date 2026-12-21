---
id: "odf/attribute-element-contexts-2"
title: "ODF attribute meanings that change with the host element (coordinates, table names, styles, text ids)"
format: "ODF 1.4 Schema"
elements: ["svg:x","table:name","table:style-name","text:id"]
facts: ["odf.svgX.general","odf.svgX.charts","odf.svgX.imageMapAreas","odf.svgX.sceneViewport","odf.svgX.captionAndAnnotation","odf.svgX.gluePoint","odf.svgX.presentationPlaceholder","odf.tableName.general","odf.tableName.spreadsheetObjects","odf.tableName.dataPilotAndMembers","odf.tableName.detectiveOperation","odf.tableStyleName.general","odf.tableStyleName.templateBands","odf.tableStyleName.cellsRowsColumnsTable","odf.textId.general","odf.textId.indexMarkPairs","odf.textId.legacyIdsAndNotes","odf.attrContexts2.viewer"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF attribute-per-element contexts (coordinates, table names, styles, text ids)

**What a viewer does with it:** read the parent element before interpreting `svg:x`, `table:name`, `table:style-name`, or `text:id` — chart offsets, pivot metadata, style families, and mark pairing rules all change with the host.

## Horizontal position (`svg:x`)

`svg:x` is a `coordinate` (§18.3.10) on most hosts, with `distance` or `percent` allowed on `draw:glue-point` and `coordinate` or `percent` on `presentation:placeholder`.

On `chart:coordinate-region`, it is the horizontal offset of the region upper-left corner from the `chart:chart` upper-left corner. On `chart:data-label` (and other positioned chart children in the same group), it uses the same chart-anchored horizontal origin.

`draw:area-polygon` and `draw:area-rectangle` use it as the x-axis corner of the image-map hotspot bounding box. On the outermost `dr3d:scene`, with `svg:y`, `svg:width`, and `svg:height`, it sets the left edge of the 3D viewport.

`draw:caption` and `office:annotation` share bounding-box horizontal placement (non-rectangular shapes use the box origin). `draw:glue-point` uses percent from the shape center horizontally when `draw:align` is absent, otherwise an absolute distance from the aligned edge. `presentation:placeholder` follows the draw bounding-box rule; percent values are relative to drawing-page height.

## Table names (`table:name`)

`table:name` is a `string` (§18.2) whose meaning is host-specific: worksheet name on `table:table`; validation rule id on `table:content-validation` (referenced from cells); named range or expression names; database range id (at most one unnamed database or named range per document for consumer-managed ranges); pivot table, group, member, and display-override labels; `table:source-cell-range` must equal a `table:named-range` name; `table:source-service` is implementation-defined; template name on `table:table-template`; source range name on `table:cell-range-source`.

On `table:operation` only, `table:name` is not a free string: it must be one of `trace-dependents`, `remove-dependents`, `trace-precedents`, `remove-precedents`, or `trace-errors` for ordered formula-tracing steps.

## Table styles (`table:style-name`)

`table:style-name` is a `styleNameRef` (§18.3.33) to automatic or common styles; the referenced `style:family` depends on the host.

`table:background` points at a `table` family style. Template band elements — `table:body`, `table:first-row`, `table:last-row`, `table:first-column`, `table:last-column`, `table:even-rows`, `table:odd-rows`, `table:even-columns`, `table:odd-columns` — each reference a `table-cell` style for that zone. `table:covered-table-cell` and `table:table-cell` use `table-cell` styles with fallback through row `table:default-cell-style-name`, then column default, then the document default `table-cell` style when unset.

`table:table-column` expects `table-column` family styles; `table:table-row` expects `table-row`; the sheet object on `table:table` expects `table` family.

## Text identifiers (`text:id`)

`text:id` is an identifier or pairwise label whose datatype and deprecation rules depend on the host.

Index marks (`text:alphabetical-index-mark-start`/`end`, `text:toc-mark-start`/`end`, `text:user-index-mark-start`/`end`) use a shared `string` on start/end pairs in the same paragraph (start first); the id must be unique except for the matching partner. `text:note` carries a `string` name for `text:note-ref` links.

Deprecated NCName uses on `draw:text-box`, `text:h`, `text:p`, and `text:changed-region` should be ignored when `xml:id` is present (and must match when both are written); on `text:p`, do not emit `text:id` without `xml:id`, and treat lone `text:id` like `xml:id`. `text:changed-region` ids also participate in `text:change-id` references for tracked changes.

## Viewer checklist

- Position charts, hotspots, 3D viewports, captions, glue points, and placeholders using each host's `svg:x` frame and percent basis.
- Index `table:name` by element kind; honor detective operation enums and named-range consistency for pivot sources.
- Resolve `table:style-name` with the correct style family and template band defaults.
- Pair mark `text:id` values inside paragraphs; prefer `xml:id` over legacy paragraph or heading `text:id`.