---
id: "odf/datapilot"
title: "ODF Calc DataPilot Tables and Materialized Summary Output"
format: "ODF Calc"
elements: ["table:data-pilot-tables","table:data-pilot-table","table:source-cell-range","table:database-source-sql","table:source-service","table:data-pilot-field","table:data-pilot-level","table:data-pilot-groups","table:data-pilot-subtotals","table:data-pilot-members"]
facts: ["odf.calc.dataPilotTables","odf.calc.dataPilotSource","odf.calc.dataPilotField","odf.calc.dataPilotGrandTotal","odf.calc.dataPilotMaterialized","odf.calc.dataPilotDatabaseSources","odf.calc.dataPilotFieldAttrs","odf.calc.dataPilotLevelInfo","odf.calc.dataPilotGroups","odf.calc.dataPilotSubtotalsMembers","odf.calc.dataPilotTargetPlacement","odf.calc.dataPilotGrandTotalLabel","odf.calcDataPilot.viewer"]
tests: ["corpus/ods/s08-pivottable-datapilot.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc DataPilot Tables and Materialized Summary Output

**What a viewer does with it:** read `table:data-pilot-table` declarations under `office:spreadsheet/table:data-pilot-tables`, resolve `@table:grand-total` (default `both`), map field orientations and functions (`table:is-data-layout-field='true'` for synthetic `Values`), inspect level/group/subtotal rules, and display the materialized worksheet cells at `@table:target-range-address`.

## Structure, sources, and target placement

Each `table:data-pilot-table` inside `office:spreadsheet/table:data-pilot-tables` carries `@table:name`, sheet-qualified `@table:target-range-address` (for example `'Sheet1.A1:Sheet1.D12'`), `@table:grand-total`, `@table:show-filter-button`, `@table:show-empty`, `@table:drill-down-on-double-click`, and grid flags (`@table:buttons`, `@table:ignore-empty-rows`, `@table:identify-categories`). Input bindings use one of five source elements:

- `table:source-cell-range[@table:cell-range-address]` with optional child `table:filter`
- `table:database-source-sql[@table:database-name, @table:sql-statement, @table:parse-sql-statement]`
- `table:database-source-table[@table:database-name, @table:database-table-name]`
- `table:database-source-query[@table:database-name, @table:query-name]`
- `table:source-service[@table:name, @table:source-name, @table:object-name]` for external OLAP or database providers

Normative grand totals sit on `table:data-pilot-table/@table:grand-total` with four values (`both`, `row`, `column`, `none`), defaulting to `both` when omitted; LibreOffice Extended mode may also emit an extension grand-total child element carrying custom captions or display flags. When LibreOffice Calc refreshes or re-saves a DataPilot table without an explicit custom caption, it writes `"Total Result"` in the grand-total header cell (corresponding to Excel's default `"Grand Total"`). Materialized DataPilot output is written directly into `table:table` cells across `@table:target-range-address` so read-only viewers render snapshots without recalculating aggregates.

## Field attributes, levels, grouping, and members

Each `table:data-pilot-field` specifies `@table:source-field-name` (empty or omitted on the synthetic data-layout field marked `table:is-data-layout-field='true'`), `@table:orientation` (`row`, `column`, `page`, `data`, `hidden`), `@table:function` (`auto`, `average`, `count`, `countnums`, `max`, `min`, `product`, `stdev`, `stdevp`, `sum`, `var`, `varp`), `@table:selected-page` (active filter for `page` orientation), and `@table:used-hierarchy` (default `-1` meaning no hierarchy applied).

Child `table:data-pilot-level` elements control empty-member visibility (`@table:show-empty`), top-N member filters (`table:data-pilot-display-info` with `@table:enabled`, `@table:data-field`, `@table:member-count`, `@table:display-member-mode` `'from-top'|'from-bottom'`), member sorting (`table:data-pilot-sort-info` with `@table:sort-mode` `'none'|'manual'|'name'|'data'`, `@table:order` `'ascending'|'descending'`, `@table:data-field`), and layout (`table:data-pilot-layout-info` with `@table:layout-mode` `'tabular-layout'|'outline-subtotals-top'|'outline-subtotals-bottom'` and `@table:add-empty-lines`). `table:data-pilot-groups` defines numeric/date interval buckets (`@table:grouped-by`: `seconds`, `minutes`, `hours`, `days`, `months`, `quarters`, `years`) or discrete `table:data-pilot-group[@table:name]` / `table:data-pilot-group-member[@table:name]` sets, while `table:data-pilot-subtotals` (`table:data-pilot-subtotal[@table:function]`, empty suppresses level subtotals) and `table:data-pilot-members` (`table:data-pilot-member` `@table:display` and `@table:show-details`) configure subtotaling, visibility, and drill-down.

## Viewer checklist

- Display worksheet cells at `@table:target-range-address` directly for static DataPilot snapshots.
- Recognize `table:is-data-layout-field='true'` as the DataPilot counterpart of OOXML `-2` field references, and normalize lowercase function names (`countnums`, `stdev`, `stdevp`).
- Default omitted `table:data-pilot-table/@table:grand-total` to `both`.
