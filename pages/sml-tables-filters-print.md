---
id: "sml/tables-filters-print"
title: "OOXML SpreadsheetML Tables, Filters, Conditional Formatting, and Print Setup"
format: "OOXML SpreadsheetML"
elements: ["table","tableParts","autoFilter","row/@hidden","conditionalFormatting","cfRule","definedName","pageSetup","pageSetUpPr"]
facts: ["sml.table.part","sml.table.rowBands","sml.autoFilter.hiddenRows","sml.cf.priorityStopIfTrue","sml.print.areaTitles","sml.print.fitToScale","sml.tablesFiltersPrint.viewer"]
tests: ["corpus/xlsx/s05-tables-filters-print.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Tables, Filters, CF Rules, and Print Setup

**What a viewer does with it:** resolve structured tables via worksheet `tableParts`, omit `row/@hidden="1"` rows for visible summaries, evaluate sorted `cfRule` rules honoring `@stopIfTrue`, and normalize sheet-scoped `_xlnm.Print_Area` ranges and clamped print scales.

## Structured tables and row filtering

A SpreadsheetML worksheet references external `xl/tables/table*.xml` parts through `tableParts`. The `headerRowCount` (default `1`) and active `totalsRowCount` (gated by `totalsRowShown`) peel off non-data rows cleanly from the outer `@ref` box. Cached row filtering sets `hidden="1"` on individual `<row>` entries inside `sheetData`.

## Conditional formatting and print regions

Conditional formatting entries carry integer `@priority` values; smaller numbers evaluate first, and matching a `@stopIfTrue="1"` rule ends further rule merging on that cell. Sheet-local `_xlnm.Print_Area` names and `@fitToPage` / `@scale` attributes (bounded cleanly inside `[10, 400]`) control pagination output.

- Subtract table header and active totals bands before iterating records.
- Respect `row/@hidden="1"` when summarizing visible rows.
- Clamp manual page scaling inside `[10, 400]` and resolve local `_xlnm.Print_Area`.
