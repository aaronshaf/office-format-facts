---
id: "odf/table-attributes-a"
title: "ODF table attributes A (ODF 1.4 Part 3 §19.584–§19.660)"
format: "ODF 1.4 Schema"
elements: ["table:cell-content-change","table:deletion","table:insertion","table:movement","table:content-validation","table:named-range","table:named-expression","table:filter","table:sort","table:database-range","table:data-pilot-table","table:data-pilot-field","table:data-pilot-groups","table:scenario","table:highlighted-range","table:table-cell","table:covered-table-cell","table:table","table:table-column","table:table-row","table:calculation-settings","chart:categories","chart:domain","draw:frame","office:annotation"]
facts: ["odf.tableAttributesA.hostMap","odf.tableAttributesA.trackedChanges","odf.tableAttributesA.cellAddressingAndRanges","odf.tableAttributesA.shapeEndAnchors","odf.tableAttributesA.contentValidation","odf.tableAttributesA.formulasAndNamedExpressions","odf.tableAttributesA.filterSortAndCompare","odf.tableAttributesA.databaseImportAndRanges","odf.tableAttributesA.dataPilot","odf.tableAttributesA.scenariosHighlightingAndDisplay","odf.tableAttributesA.defaultStylesAndSubtables","odf.tableAttributesA.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF table attributes A (table:acceptance-state–table:label-cell-range-address)

**What a viewer does with it:** route each `table:*` attribute in §19.584–§19.660 by its host, then apply change-track state, cell-range datatypes, validation conditions, formula host properties, filter and sort rules, database-import flags, data-pilot functions, scenario chrome, and default cell styles.

## Concepts

Part 3 §19.584–§19.660 is the first half of the `table:` attribute vocabulary. Several names are shared: `table:data-type` is a color-aware filter token on `table:filter-condition` and an `automatic`/`number`/`text` token on sort keys; `table:display` defaults true on groups and data-pilot members but false on help and error messages. Datatypes come from §18.2 and §18.3.x (`cellAddress`, `cellRangeAddress`, `cellRangeAddressList`, `boolean`, `color`, `styleNameRef`).

## Tracked changes

`table:acceptance-state` on insertions, deletions, movements, and cell-content changes is `accepted`, `pending` (default), or `rejected`. `table:count` (`positiveInteger`, default `1`) sizes an insertion. `table:id` (string) joins related change records. `table:cell-address` on `table:change-track-table-cell` is the original `cellAddress`. `table:end-position` on `table:movement-cut-off` is an exclusive integer. `table:index` on `table:operation` orders detective steps.

## Cell addressing and ranges

- `table:base-cell-address` (`cellAddress`) on validations, named expressions, and named ranges must name a table; `$` markers may be omitted. Relative named-range addresses need this base and are offsets from the cell that uses the name.
- `table:cell-range` (`cellRangeAddressList`) feeds `chart:footer`, `chart:subtitle`, and `chart:title`.
- `table:cell-range-address` is a list on chart categories and domains, a single range on highlights, named ranges, and source-cell ranges. Chart plot-area use is removed. A bubble domain supplies x and y; scatter supplies x; surface uses the first domain as y and the second as x when the series value range is two-dimensional.
- `table:data-cell-range-address` and `table:label-cell-range-address` (`cellRangeAddress`) pair data and header labels on `table:label-range`.
- Integer corners `table:column`, `table:end-column`, `table:end-row`, and `table:end-table` bound change-track source and target ranges; the end values are inclusive.

## Shape end anchors

On drawing shapes and annotations in a spreadsheet, `table:end-cell-address` (`cellAddress`) plus `table:end-x`/`table:end-y` (`coordinate`) place the far corner relative to that cell's top-left. Shape size attributes are ignored for that end.

## Content validation

`table:allow-empty-cell` (boolean, default `true`) on `table:content-validation` decides whether emptiness is allowed. `table:condition` is a string: optional prefix, colon, boolean expression; a missing prefix selects the OpenFormula 1.2 formula namespace. Families cover text length, list membership, typed numeric/date/time tests, relational `cell-content()` comparisons, and `is-true-formula`. `table:content-validation-name` on a cell must match `table:name` of a validation; omitting it leaves the cell unconstrained. `table:display-list` is `none`, `unsorted` (default), or `sort-ascending`. `table:execute` on `table:error-macro` defaults `true`.

## Formulas and named expressions

`table:formula` on cells (and change-track cells) is a string with an optional namespace prefix; unprefixed text is OpenFormula 1.2. `table:expression` on `table:named-expression` follows the same prefix rule, requires earlier declaration of nested names, and needs `table:base-cell-address` for relative refs. `table:automatic-find-labels` (default `true`) on calculation settings enables OpenFormula automatic label lookup. `table:date-value` on `table:null-date` defaults to `1899-12-30`. Host-dependent properties listed with `table:formula` also apply to `table:condition`, `table:expression`, and `style:condition`.

## Filter, sort, and compare

`table:algorithm` (string) on `table:sort` names the key comparison, preferably with a namespace prefix. `table:case-sensitive` defaults `true` on calculation settings and `false` on filter, sort, and subtotal rules. `table:condition-source` on `table:filter` is `self` (default) or `cell-range`; the latter reads `table:condition-source-range-address`, whose first row is labels and whose later rows AND within a row and OR across rows. `table:data-type` on a filter condition is `text` (default), `number`, `text-color`, `data-style-color`, or `background-color`; color filters inside a data-pilot table are ignored. On `table:sort-by` and `table:sort-groups` it is `automatic` (default), `number`, `text`, or a custom-order string. `table:embedded-number-behavior` is `alpha-numeric` (default), `integer`, or `double`. `table:field-number` is a `nonNegativeInteger` index in the database range. `table:display-duplicates` defaults `true`. `table:bind-styles-to-content` defaults `true` when `table:sort-groups` is present.

## Database import and ranges

`table:database-name` and `table:database-table-name` (strings) identify an SQL source. On `table:database-range`, `table:contains-header` defaults `true`, `table:display-filter-buttons` defaults `false`, `table:has-persistent-data` defaults `true`, and `table:is-selection` defaults `false`. `table:filter-name` and `table:filter-options` on linked table and cell-range sources are implementation-dependent file-type tokens.

## Data pilot

`table:function` shares `average`, `count`, `countnums`, `max`, `min`, `product`, `stdev`, `stdevp`, `sum`, `var`, `varp`, plus an implementation-defined string. Data-pilot fields with `column` or `row` orientation only accept `auto`; subtotals may also use `auto` to reuse the data-orientation functions. `table:grand-total` is `none`, `row`, `column`, or `both` (default). Date groups take `table:date-start`/`table:date-end` (`auto` or `dateOrDateTime`) and `table:grouped-by` (`seconds` … `years`). Numeric groups take `table:end` (`auto` or double). `table:buttons` lists absolute cells that render as reorder controls. `table:drill-down-on-double-click` defaults `true`. `table:identify-categories` and `table:ignore-empty-rows` default `false`. `table:is-data-layout-field` is a string `true`/`false`, default `false`. `table:application-data` must not affect behavior.

## Scenarios, highlighting, and display

On `table:scenario`, `table:copy-back`, `table:copy-formulas`, `table:copy-styles`, and `table:display-border` default `true`; `table:border-color` is a `color`; `table:comment` is a string; `table:is-active` selects the live scenario. `table:display` defaults `true` on column/row groups and data-pilot members, `false` on help and error messages. `table:contains-error` on a highlighted range defaults `false`; `table:direction` is `from-another-table`, `from-same-table`, or `to-another-table`.

## Default styles and subtables

`table:default-cell-style-name` (`styleNameRef`) on a row wins over the same attribute on a column. Deprecated `table:first-row-end-column` and `table:first-row-start-column` on `table:table-template` take `row` or `column`; newer `table:use-*-styles` flags replace them. `table:is-sub-table` (default `false`) makes a nested table fill its parent cell, merge borders, and drop its own style.

## Viewer checklist

- Dispatch each `table:*` token by host before reading datatype or defaults.
- Default change-track state to `pending`; join records through `table:id`.
- Resolve relative named ranges against `table:base-cell-address`.
- Place a sheet shape's far corner from `table:end-cell-address` plus `table:end-x`/`table:end-y`.
- Evaluate `table:condition` after `table:allow-empty-cell`; treat unprefixed expressions as OpenFormula 1.2.
- Decode a cell-range filter as AND within each criteria row and OR across those rows.
- Use natural sort only when `table:embedded-number-behavior` is `integer` or `double`.
- Apply `table:function` `auto` only on data-pilot fields and subtotals.
- Prefer a row default cell style over a column default; treat `table:is-sub-table` as a cell-filling nested table.
