---
id: "odf/database-queries-table-representations"
title: "ODF database forms, queries, and table representations (ODF 1.4 Part 3 §12.25–§12.35)"
format: "ODF 1.4 Schema"
elements: ["db:forms","db:reports","db:component","db:component-collection","db:queries","db:query-collection","db:query","db:order-statement","db:filter-statement","db:update-table","db:table-representations","db:table-representation","db:columns","db:column"]
facts: ["odf.dbQueries.formsAndReportsGeneral","odf.dbQueries.componentAndCollection","odf.dbQueries.queriesAndCollections","odf.dbQueries.queryElement","odf.dbQueries.orderAndFilterStatements","odf.dbQueries.updateTable","odf.dbQueries.tableRepresentations","odf.dbQueries.columnsAndColumn","odf.dbQueries.columnDefaultValues","odf.dbQueries.styleNameRefs","odf.dbQueries.objectTitleDescription","odf.dbQueries.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF database forms, queries, and table representations

**What a viewer does with it:** open form and report subdocuments through the ordinary text or spreadsheet pipeline, and treat stored queries, order/filter fragments, and table-grid presentation nodes as read-only metadata that must never run SQL.

## Concepts

Under `office:database`, forms and reports are listed as components that either point at a packaged subdocument or nest an `office:document` (or MathML) payload. Saved queries live in a parallel folder tree whose leaves hold SQL text, optional writable-table names, and grid column settings. Table representations describe how a front-end would present a table in a grid, sharing order, filter, and column children with queries. Style-name attributes select table, row, column, or cell styles; typed `office:*` value attributes declare column defaults.

## Elements

| Element | Parent | Role |
|---------|--------|------|
| `db:forms` | `office:database` | Attribute-free list of form components and collections |
| `db:reports` | `office:database` | Attribute-free list of report components and collections |
| `db:component-collection` | `db:forms`, `db:reports`, or another collection | Named folder of components and nested collections |
| `db:component` | `db:forms`, `db:reports`, or a collection | One form or report; locator and/or inline `office:document` / `math:math` |
| `db:queries` | `office:database` | Attribute-free list of queries and query folders |
| `db:query-collection` | `db:queries` or another collection | Named folder of queries and nested folders |
| `db:query` | `db:queries` or a collection | One saved query; wraps order, filter, update-table, and columns |
| `db:order-statement` | `db:query` or `db:table-representation` | Empty leaf holding an ORDER BY fragment |
| `db:filter-statement` | `db:query` or `db:table-representation` | Empty leaf holding a WHERE fragment |
| `db:update-table` | `db:query` | Empty leaf naming the writable table for a multi-table SELECT |
| `db:table-representations` | `office:database` | Attribute-free list of table-grid presentations |
| `db:table-representation` | `db:table-representations` | How one table is shown; wraps columns, order, and filter |
| `db:columns` | `db:query` or `db:table-representation` | Attribute-free list of `db:column` |
| `db:column` | `db:columns` | Empty leaf of grid presentation settings and typed defaults |

`db:order-statement`, `db:filter-statement`, `db:update-table`, and `db:column` permit no child elements. `db:forms`, `db:reports`, `db:queries`, `db:table-representations`, and `db:columns` carry no attributes.

## Attributes

### `db:component` and `db:component-collection`

- `db:name`, `db:title`, `db:description` — identifier and human-readable labels.
- `db:as-template` (on `db:component`) — boolean; true marks the document as a template for a table structure created inside the database.
- `xlink:href` (on `db:component`) — IRI of the form or report when the payload is not inline.
- `xlink:type` — always `simple` in OpenDocument instances.
- `xlink:actuate` — `onRequest` when present.
- Inline alternative: child `office:document` or `math:math`.

### `db:query` and `db:query-collection`

- `db:name`, `db:title`, `db:description` — identifier and labels.
- `db:command` (on `db:query`) — SQL select text stored as metadata.
- `db:escape-processing` — boolean, default `true`; true lets a consumer interpret the statement before a driver, false passes it through.
- `db:style-name` — table-family style.
- `db:default-row-style-name` — row style for the whole query grid.

### `db:order-statement` and `db:filter-statement`

- `db:command` — ORDER BY or WHERE fragment.
- `db:apply-command` — boolean, default `false`; true would append the fragment to an underlying statement.

### `db:update-table`

- `db:name` — writable table.
- `db:catalog-name` and `db:schema-name` — optional qualifiers.

### `db:table-representation`

- `db:name` — table name; catalog and schema may be required to fully identify it.
- `db:catalog-name` and `db:schema-name` — optional qualifiers.
- `db:title` and `db:description` — labels.
- `db:style-name` — table-family style.
- `db:default-row-style-name` — row style for the whole table grid.

### `db:column`

- `db:name`, `db:title`, `db:description` — identifier and labels.
- `db:visible` — boolean, default `true`; false hides the column from the grid.
- `db:style-name` — table-column family style.
- `db:default-cell-style-name` — cell style for every cell in the column.
- Typed defaults — `office:value-type` selects which payload applies: `office:boolean-value`, `office:currency`, `office:date-value`, `office:string-value`, `office:time-value`, or `office:value`.

## Viewer checklist

- Render `db:forms` and `db:reports` by opening packaged or inline subdocuments; do not follow locators as live network fetches in a sandbox.
- Treat `db:queries` as a stored-query catalog; never run `db:command` or interpret escape processing.
- Default omitted `db:escape-processing` to `true`, `db:apply-command` to `false`, and `db:visible` to `true`.
- Qualify `db:table-representation` and `db:update-table` with catalog and schema when those attributes appear.
- Resolve `db:style-name` against the table or table-column family required by the host element, and treat `office:*` value attributes on `db:column` as declared defaults.
