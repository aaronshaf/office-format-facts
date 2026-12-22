---
id: "odf/table-attributes-b"
title: "ODF table attributes B (ODF 1.4 Part 3 §19.661–§19.754)"
format: "ODF 1.4 Schema"
elements: ["table:sort","table:table-cell","table:covered-table-cell","table:table-column","table:table-row","table:table","table:data-pilot-field","table:data-pilot-table","table:data-pilot-groups","table:filter-condition","table:named-range","table:database-range","table:iteration","table:calculation-settings","table:tracked-changes","table:deletion","table:insertion","table:table-template","table:table-source","table:source-service","table:consolidation","table:scenario","office:spreadsheet","draw:frame","office:annotation"]
facts: ["odf.tableAttributesB.hostMap","odf.tableAttributesB.sortLocale","odf.tableAttributesB.spansRepeatsAndMatrices","odf.tableAttributesB.dataPilotOrientationMembersAndReferences","odf.tableAttributesB.protection","odf.tableAttributesB.namesAndDetective","odf.tableAttributesB.filterOperatorsSearchAndWildcards","odf.tableAttributesB.databaseRefreshSqlAndExternalSources","odf.tableAttributesB.iterationCalcPrintAndVisibility","odf.tableAttributesB.changeTrackingGeometryAndTypes","odf.tableAttributesB.stylesTemplatesTargetsAndBackground","odf.tableAttributesB.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF table attributes B (table:language–table:visibility)

**What a viewer does with it:** finish the `table:` attribute vocabulary from `table:language` through `table:visibility`. The original slice ends at `table:table-background` (§19.733); the remaining `table:*` names through §19.754 complete the namespace before `text:*` starts at §19.755. Apply sort locale, repeats and merges, data-pilot orientation, protection keys, detective names, filter operators, linked-source refresh, iteration and print, change-track geometry, and template banding.

## Concepts

Part 3 §19.661–§19.754 covers `table:language` through `table:visibility`. Shared names again change with the host: `table:name` is a detective verb on `table:operation` and an identifier elsewhere; `table:orientation` is a five-token data-pilot set but only `row`/`column` on database and label ranges; `table:type` is a data-pilot display mode on a field reference and `row`/`column`/`table` on insertions and deletions. `table:tab-color` has moved to §20.442.

## Sort locale

On `table:sort`, `table:language` is a `languageCode`, `table:script` a `scriptCode` used only when RFC 5646 requires a script subtag, and `table:rfc-language-tag` a `language` tag used only when the language/script/country triple cannot express the locale. A producer may also write a close triple for older consumers, but that triple must not contradict the tag.

## Spans, repeats, and matrices

`table:number-columns-repeated` and `table:number-rows-repeated` (`positiveInteger`, default `1`) collapse adjoining identical cells, columns, or rows. `table:number-columns-spanned` and `table:number-rows-spanned` (default `1`) merge cells; every hidden cell must appear as `table:covered-table-cell`. Matrix extents `table:number-matrix-columns-spanned` and `table:number-matrix-rows-spanned` sit on ordinary and change-track cells; `table:matrix-covered` (default `false`) marks a change-track cell inside a matrix. `table:last-column-spanned` and `table:last-row-spanned` on `table:cell-range-source` cache a possibly stale source size.

## Data-pilot orientation, members, and references

`table:orientation` on a data-pilot field is `row`, `column`, `data`, `hidden`, or `page` (a filter whose chosen value is `table:selected-page`). Database ranges default to `row`; label ranges take `row` or `column`. `table:layout-mode` is `tabular-layout`, `outline-subtotals-top`, or `outline-subtotals-bottom`. `table:member-type` is `named` (uses `table:member-name`), `next`, or `previous`. `table:sort-mode` is `data`, `manual`, `name`, or `none`. `table:show-filter-button` defaults `true`. `table:used-hierarchy` defaults `-1` (no hierarchy). `table:type` on a field reference is `none` (unmodified results), `member-difference`, `member-percentage`, `member-percentage-difference`, `running-total`, `row-percentage`, `column-percentage`, `total-percentage`, or `index`. Numeric groups use `table:start` (`auto` or double) and `table:step` (double).

## Protection

Deprecated `table:protect` on cells is replaced by `table:protected` (boolean, default `false` on cells and tables). A protected table still leaves a cell editable unless its table-cell style has `style:cell-protect` other than `none`. Scenario protection is evaluated only when the host table is protected. `table:structure-protected` on `office:spreadsheet` (default `false`) blocks inserting, deleting, moving, or renaming sheets. `table:protection-key` (string of digest material, UTF-8 password bytes) plus `table:protection-key-digest-algorithm` (`anyIRI`) authenticate removal. Consumers must accept the W3C XML-DSig SHA-1 identifier (the default) and the SHA-256 identifier; producers should prefer SHA-256. Other IRIs are implementation-defined.

## Names and detective operations

`table:name` is a string identifier on tables, named ranges, named expressions, validations, database ranges, data-pilot objects, source services, and templates. A document may have at most one unnamed database range, used for ad-hoc filter or sort. On `table:operation` the closed set is `trace-dependents`, `remove-dependents`, `trace-precedents`, `remove-precedents`, and `trace-errors`. `table:source-cell-range` `table:name` must match a `table:named-range`.

## Filter operators, search, and wildcards

`table:operator` on `table:filter-condition` includes relational ops, `begins`/`contains`/`ends` and their negations, `match`/`!match`, `empty`/`!empty`, and `top`/`bottom` `values`/`percent`. Color comparisons allow only `=` and `!=`. `table:order` is `ascending` (default on sort-by and sort-groups) or `descending`. `table:search-criteria-must-apply-to-whole-cell` defaults `true`. `table:use-regular-expressions` (default `true`) and `table:use-wildcards` (default `false`) are mutually exclusive; wildcards treat `?` as one character, `*` as any sequence, and `~` as an escape. `table:value` on a filter condition may be string, double, color, `window-font-color`, or `transparent`; on `table:filter-set-item` it is a string.

## Linked sources, SQL, and refresh

`table:mode` on `table:table-source` is `copy-all` (default) or `copy-results-only`. `table:on-update-keep-size` defaults `true`; `table:on-update-keep-styles` defaults `false` (use the document default cell style after refresh). `table:parse-sql-statement` defaults `false`. `table:sql-statement`, `table:query-name`, `table:table-name` (omitted means the first source table), `table:refresh-delay` (`duration`), and the source-service strings `table:object-name`, `table:source-name`, `table:user-name`, and `table:password` are implementation-dependent where noted. `table:link-to-source-data` on a consolidation defaults `false`.

## Iteration, calculation, print, and visibility

On `table:iteration`, `table:status` is `enable` or `disable` (default), `table:maximum-difference` defaults `0.001`, and `table:steps` defaults `100`. `table:null-year` defaults `1930`. `table:precision-as-shown` defaults `false`. `table:value-type` on `table:null-date` is only `date`. `table:print` on `table:table` defaults `true` but a hidden table is not printed. `table:print-ranges` (`cellRangeAddressList`) names the printed area; omitting it prints the used range. `table:visibility` on rows and columns is `visible` (default), `collapse`, or `filter`.

## Change-track geometry and types

`table:marked-invalid` on `table:highlighted-range` cannot share the element with any other attribute. `table:multi-deletion-spanned` on the first `table:deletion` of a simultaneous delete is the total span. `table:position`, `table:start-position` (inclusive), `table:row`, `table:start-column`, `table:start-row`, `table:start-table`, and `table:table` (integer table number) locate edits and range corners. `table:rejecting-change-id` names the earlier record this one replaced. `table:track-changes` on `table:tracked-changes` defaults `false`. `table:type` on insertion and deletion is `row`, `column`, or `table`.

## Styles, templates, targets, and background

`table:style-name` (`styleNameRef`) selects family `table`, `table-cell`, `table-column`, or `table-row` by host. A cell without it uses the row default, then the column default, then the default table-cell style. `table:paragraph-style-name` styles empty paragraphs in template-generated cells. `table:template-name` on `table:table` names a template; the six `table:use-*-styles` booleans (all default `false`) enable banding and header/footer styles. Deprecated last-row corner attributes on the template take `row` or `column`. `table:table-background` (boolean) on drawing shapes in a sheet puts the shape behind (`true`) or in front of (`false`) cells. `table:target-range-address` is an absolute range: the data-pilot display area, the database range, a filter result that leaves source rows visible, or a sort destination (omit to sort in place). `table:range-usable-as` on a named range defaults `none`. `table:use-labels` on a consolidation defaults `none`. `table:title` captions help and error messages.

## Viewer checklist

- Prefer `table:rfc-language-tag` on a sort when present.
- Expand repeats from `1` and insert covered cells under every span greater than one.
- Treat data-pilot `page` orientation as a filter keyed by `table:selected-page`.
- Lock structure with `table:structure-protected` and cells with `table:protected` plus `style:cell-protect`; default the protection-key digest to the XML-DSig SHA-1 identifier and accept SHA-256.
- Read `table:name` as a detective verb only on `table:operation`.
- Keep regular expressions and wildcards from both being true.
- Leave iteration off until `table:status` is `enable`.
- Print only displayed tables; use `table:print-ranges` or the used area.
- Distinguish `filter` visibility from `collapse`; paint shapes behind cells when `table:table-background` is true.
- Apply template banding only when the matching `use-*-styles` flags are true.
