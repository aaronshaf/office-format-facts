---
id: "odf/datapilot"
title: "ODF Calc DataPilot Tables and Materialized Summary Output"
format: "ODF Calc"
elements: ["table:data-pilot-tables","table:data-pilot-table","table:source-cell-range","table:data-pilot-field","table:data-pilot-grand-total"]
facts: ["odf.calc.dataPilotTables","odf.calc.dataPilotSource","odf.calc.dataPilotField","odf.calc.dataPilotGrandTotal","odf.calc.dataPilotMaterialized","odf.calcDataPilot.viewer"]
tests: ["corpus/ods/s08-pivottable-datapilot.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc DataPilot Tables and Materialized Summary Output

**What a viewer does with it:** read `table:data-pilot-table` declarations under `office:spreadsheet/table:data-pilot-tables`, map field orientations and functions, resolve four-state grand total flags (default `both`), and rely on the worksheet cells stored at `table:target-range-address` for display.

## Structure and field roles

A DataPilot definition binds its source via `table:source-cell-range/@table:cell-range-address` or external `table:source-service`, while writing summarized output into regular worksheet cells at `table:target-range-address`. Each `table:data-pilot-field` declares an orientation (`row`, `column`, `page`, `data`, `hidden`), optional aggregation function, and optional `table:is-data-layout-field="true"` flag for the synthetic layout field.

- Render target cells directly for read-only display without recomputing aggregates.
- Default omitted `table:data-pilot-grand-total/@table:display` to `both`.
- Treat lowercase DataPilot function names (`countnums`, `stdev`, `stdevp`) consistently with OOXML equivalents.
