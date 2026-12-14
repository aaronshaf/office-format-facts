---
id: "odf/spreadsheet-tables-filters"
title: "ODF Calc Database Ranges, Filtered Rows, Conditional Formatting, and Print Ranges"
format: "ODF Spreadsheet (ODS)"
elements: ["table:database-ranges","table:database-range","table:table-row/@table:visibility","style:map","table:table/@table:print-ranges","style:page-layout-properties/@style:scale-to"]
facts: ["odf.calc.databaseRange","odf.calc.rowVisibility","odf.calc.condFormatMap","odf.calc.printRanges","odf.calc.scaleToPages","odf.tablesFiltersPrint.viewer"]
tests: ["corpus/ods/s05-tables-filters-print.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc Database Ranges, Filtered Rows, Conditional Rules, and Print Setup

**What a viewer does with it:** interpret `table:database-range` regions with `@table:contains-header`, skip `table:visibility="filter"` or `"collapse"` rows, resolve ordered `style:map` / `calcext:conditional-formats`, and normalize `@table:print-ranges`.

## Database ranges and row visibility

Calc represents filterable tabular regions via `<table:database-range>` entries and marks hidden rows directly on `<table:table-row>` with `table:visibility="filter"` or `table:visibility="collapse"`. Repeated rows share the same visibility flag across the full repetition span.

## Print regions and page scaling

Each worksheet records printable bounds on `table:table/@table:print-ranges` using space-separated dot-qualified cell ranges such as `Sales.A1:Sales.B4`. Page layout properties provide explicit scale factors (`style:scale-to`) or fit-to-grid targets (`style:scale-to-X` / `style:scale-to-Y`).

- Exclude `"filter"` and `"collapse"` rows from visible counts across row repeats.
- Normalize `@table:print-ranges` by stripping leading `SheetName.` prefixes when pairing with OOXML `_xlnm.Print_Area`.
