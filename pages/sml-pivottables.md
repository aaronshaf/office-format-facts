---
id: "sml/pivottables"
title: "OOXML SpreadsheetML PivotTables and Pivot Caches"
format: "OOXML SpreadsheetML"
elements: ["pivotTableDefinition","pivotCacheDefinition","pivotCacheRecords","pivotField","dataField"]
facts: ["sml.pivot.parts","sml.pivot.location","sml.pivot.axes","sml.pivot.subtotals","sml.pivot.grandTotals","sml.pivot.cachedGrid","sml.pivot.viewer"]
tests: ["corpus/xlsx/s08-pivottable-datapilot.xlsx","corpus/xlsx/alloy-missing-pivot-cache.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML PivotTables and Pivot Caches

**What a viewer does with it:** validate worksheet → pivotTable → pivotCacheDefinition links, interpret `location/@ref` header/data offsets and axis layouts (`-2` marks synthetic `Values`), normalize `dataField/@subtotal` (default `sum`), default grand totals to enabled, and display pre-computed worksheet grid cells.

## Packaging chain and axes

Workbook metadata registers `pivotCache` slots alongside worksheet `.rels` targeting `/xl/pivotTables/pivotTableN.xml`, which in turn point to `pivotCacheDefinition*.xml` (missing-cache case modeled in [pivot_caches.als](../formal/alloy/pivot_caches.als)). Inside `rowFields` or `colFields`, negative index `-2` identifies the `Values` pseudo-field rather than indexing `cacheFields`.

## Totals and cached grids

Eleven `ST_DataConsolidateFunction` tokens specify aggregations, defaulting omitted `@subtotal` to `sum`. Omitted `@rowGrandTotals` and `@colGrandTotals` both default to `true`. Pre-populated worksheet cells under `location/@ref` allow read-only viewers to render summaries immediately.

- Check relationship links before indexing `cacheFields`.
- Guard negative field references (`-2` vs negative invalid slots).
- Normalize camelCase subtotal names (`countNums`, `stdDev`, `stdDevp`) when comparing across formats.
