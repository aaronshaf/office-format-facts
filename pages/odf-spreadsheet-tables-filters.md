---
id: "odf/spreadsheet-tables-filters"
title: "ODF Calc Database Ranges, Filtered Rows, Conditional Formatting, and Print Ranges"
format: "ODF Spreadsheet (ODS)"
elements: ["table:database-ranges","table:database-range","table:filter","table:table-row/@table:visibility","style:map","calcext:conditional-formats","table:table-header-rows","table:table/@table:print-ranges","style:table-properties","style:page-layout-properties/@style:scale-to"]
facts: ["odf.calc.databaseRange","odf.calc.rowVisibility","odf.calc.condFormatMap","odf.calc.printRanges","odf.calc.scaleToPages","odf.calc.databaseRangeSortFilterFlags","odf.calc.filterTreeOperators","odf.calc.condFormatRulesAndExt","odf.calc.headerBandsAndPrintFlag","odf.calc.tablePropertiesDisplay","odf.tablesFiltersPrint.viewer"]
tests: ["corpus/ods/s05-tables-filters-print.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Calc Database Ranges, Filtered Rows, Conditional Rules, and Print Setup

**What a viewer does with it:** interpret `table:database-range` regions with their header/filter/sort defaults, skip `table:visibility="filter"` or `"collapse"` rows, resolve ordered `style:map` and `calcext:conditional-formats` rules, honor `@table:print` and `style:table-properties/@table:display`, and normalize `@table:print-ranges` and `style:scale-to*` targets.

## Database ranges, filters, and row visibility

Calc represents tabular regions via `<table:database-ranges>/<table:database-range>` carrying `@table:name` and sheet-qualified `@table:target-range-address` (such as `'Sheet1.A1:Sheet1.F50'`). Defaults are `table:contains-header="true"`, `table:display-filter-buttons="false"`, `table:has-persistent-data="true"`, `table:orientation="row"`, `table:on-update-keep-styles="false"`, and `table:on-update-keep-size="true"`. Optional children include `table:filter`, `table:sort/table:sort-by[@table:field-number, @table:data-type, @table:order]` (where `table:field-number` is a 0-based `nonNegativeInteger` offset from the range start), and `table:subtotal-rules/table:subtotal-rule`.

Filtered or manually collapsed rows record `table:visibility="filter"` or `table:visibility="collapse"` directly on `table:table-row` across the full repeat span. Filter predicates inside `table:filter` nest one root `table:filter-condition`, `table:filter-and`, or `table:filter-or` Boolean tree supporting `text`/`number` data types, non-regex operators (`=`, `!=`, `<`, `>`, `<=`, `>=`, `begins`, `!begins`, `ends`, `!ends`, `contains`, `!contains`, `empty`, `!empty`, `top values`, `bottom values`, `top percent`, `bottom percent`), and regex operators (`match`, `!match`); when `table:filter-set-item[@table:value]` children appear inside `table:filter-condition`, discrete set membership overrides `@table:operator`, `@table:value`, and `@table:data-type`.

## Conditional formatting, table display, and print setup

Standard ODF conditional formatting evaluates `style:style/style:map[@style:condition, @style:apply-style-name, @style:base-cell-address]` predicates (`cell-content()` or `is-true-formula()`) in document order, while LibreOffice Extended also emits range-based `table:table/calcext:conditional-formats/calcext:conditional-format[@calcext:target-range-address]` containing `calcext:condition`, `calcext:color-scale` (`calcext:color-scale-entry`), `calcext:data-bar` (`calcext:formatting-entry`), and `calcext:icon-set[@calcext:icon-set-type]`.

Worksheet print bounds sit on `table:table/@table:print-ranges` as a whitespace-separated `cellRangeAddressList` (such as `Sales.A1:Sales.B4`), paired with structural `table:table-header-rows` and `table:table-header-columns` repeating wrappers. `table:table/@table:print` defaults to `true`, while `style:table-properties/@table:display="false"` hides the sheet tab and suppresses printing even if `@table:print` is `true`; `style:table-properties` also sets `@table:border-model` (`collapsing`, `separating`), `@table:align` (`left`, `center`, `right`, `margins`), and `@style:master-page-name`. On `style:page-layout-properties`, scaling uses percentage `@style:scale-to`, total page cap `@style:scale-to-pages`, or grid caps `@style:scale-to-X` / `@style:scale-to-Y`.

## Viewer checklist

- Read `table:database-range` header flags before treating the top row as data.
- Skip `table:table-row` entries with `table:visibility="filter"` or `"collapse"` when counting visible rows across repeats.
- Strip leading `SheetName.` qualifiers cleanly when normalizing `@table:print-ranges`.
