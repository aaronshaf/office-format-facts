---
id: "odf/datapilot"
title: "ODF Calc DataPilot Tables and Materialized Summary Output"
format: "ODF Calc"
elements: ["table:data-pilot-tables","table:data-pilot-table","table:source-cell-range","table:database-source-sql","table:data-pilot-field","table:data-pilot-level","table:data-pilot-groups","table:data-pilot-subtotal","table:data-pilot-members","table:data-pilot-grand-total"]
facts: ["odf.calc.dataPilotTables","odf.calc.dataPilotSource","odf.calc.dataPilotField","odf.calc.dataPilotGrandTotal","odf.calc.dataPilotMaterialized","odf.calc.dataPilotDatabaseSources","odf.calc.dataPilotFieldAttrs","odf.calc.dataPilotLevelInfo","odf.calc.dataPilotGroups","odf.calc.dataPilotSubtotalsMembers","odf.calc.dataPilotTargetPlacement","odf.calcDataPilot.viewer"]
tests: ["corpus/ods/s08-pivottable-datapilot.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc DataPilot Tables and Materialized Summary Output

**What a viewer does with it:** read `table:data-pilot-table` declarations under `office:spreadsheet/table:data-pilot-tables`, map field orientations and functions, resolve four-state grand total flags (default `both`), and rely on the worksheet cells stored at `table:target-range-address` for display.

## Structure, sources, and field roles

A DataPilot definition binds worksheet inputs via `table:source-cell-range`, SQL/database inputs via `table:database-source-sql`, `table:database-source-table`, or `table:database-source-query`, or external providers via `table:source-service`. Output cells materialize into the sheet range named by `table:target-range-address`, accompanied by table-level refresh/UI flags (`table:buttons`, `table:ignore-empty-rows`, `table:identify-categories`). Each `table:data-pilot-field` specifies `@table:source-field-name`, `@table:orientation` (`row`, `column`, `page`, `data`, `hidden`), `@table:function`, `@table:selected-page`, `@table:used-hierarchy`, and optional `table:is-data-layout-field="true"`.

## Levels, grouping, subtotals, and members

Child `table:data-pilot-level` elements control empty-member visibility (`table:show-empty`), top-N slicing (`table:data-pilot-display-info`), member sorting (`table:data-pilot-sort-info`), and tabular/outline layout modes (`table:data-pilot-layout-info`). `table:data-pilot-groups` defines numeric/date interval buckets (`seconds`..`years`) or explicit `table:data-pilot-group` member sets, while `table:data-pilot-subtotals` and `table:data-pilot-members` (`@table:display`, `@table:show-details`) configure level aggregates and per-member visibility or drill-down state.

- Render target cells directly for read-only display without recomputing aggregates.
- Default omitted `table:data-pilot-grand-total/@table:display` to `both`.
- Treat lowercase DataPilot function names (`countnums`, `stdev`, `stdevp`) consistently with OOXML equivalents.
