---
id: "sml/pivottables"
title: "OOXML SpreadsheetML PivotTables and Pivot Caches"
format: "OOXML SpreadsheetML"
elements: ["pivotTableDefinition","pivotCacheDefinition","pivotCacheRecords","pivotField","dataField","sharedItems","rowItems","colItems","location"]
facts: ["sml.pivot.parts","sml.pivot.location","sml.pivot.axes","sml.pivot.subtotals","sml.pivot.grandTotals","sml.pivot.cachedGrid","sml.pivot.cacheSharedItems","sml.pivot.cacheRecords","sml.pivot.layoutItems","sml.pivot.layoutForms","sml.pivot.cacheSourceRefresh","sml.pivot.locationPageOffsets","sml.pivot.viewer"]
tests: ["corpus/xlsx/s08-pivottable-datapilot.xlsx","corpus/xlsx/alloy-missing-pivot-cache.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML PivotTables and Pivot Caches

**What a viewer does with it:** validate worksheet → `pivotTable` → `pivotCacheDefinition` → `pivotCacheRecords` relationships, interpret `location/@ref` header/data/page offsets and axis layouts (`-2` marks the synthetic `Values` axis), distinguish `pivotTableDefinition` vs `pivotField` layout defaults (`pivotTableDefinition/@outline` defaults to `false`), normalize `dataField/@subtotal` (default `sum`), default grand totals to enabled, and display pre-computed worksheet grid cells.

## Packaging chain and cache sources

Workbook metadata registers `workbook/pivotCaches/pivotCache[@cacheId, @r:id]` alongside worksheet `.rels` targeting `xl/pivotTables/pivotTable*.xml` (relationship suffix `pivotTable`), which in turn link to `xl/pivotCache/pivotCacheDefinition*.xml` (`pivotCacheDefinition`) and optional `xl/pivotCache/pivotCacheRecords*.xml` (`pivotCacheRecords`); missing-cache states are modeled in [pivot_caches.als](../formal/alloy/pivot_caches.als).

`pivotCacheDefinition/cacheSource/@type` selects `worksheet`, `external`, `consolidation`, or `scenario` inputs (with `worksheetSource` binding either `@ref` + `@sheet` or `@name`). `@refreshOnLoad` defaults to `false` (when `true`, requests cache rebuild on workbook open) and `@saveData` defaults to `true` (when `false`, `pivotCacheRecords` may be omitted). Each `cacheField/sharedItems` element pools distinct typed values (`s/@v`, `n/@v`, `b/@v`, `d/@v` ISO 8601 `dateTime`, `e/@v`, `m` blank) with `contains*` type flags (`containsSemiMixedTypes`, `containsNonDate`, `containsDate`, `containsString`, `containsBlank`, `containsMixedTypes`, `containsNumber`, `containsInteger`). `pivotCacheRecords/r` children align 1:1 with `cacheFields/cacheField` order, storing `x/@v` 0-based indices into `sharedItems` or inline `n`/`s`/`b`/`d`/`e`/`m` elements when `sharedItems` is unpooled.

## Axes, items, and layout forms

`pivotField/@axis` selects `axisRow`, `axisCol`, `axisPage`, or `axisValues`. Inside `rowFields` or `colFields`, negative index `x="-2"` denotes the synthetic `Values` pseudo-field rather than an index into `cacheFields`. `pivotFields` configures per-field axis, sort type, subtotals, and items; `pageFields` lists `pageField[@fld, @item, @hier, @name]` filter slots; `dataFields` defines `dataField[@fld, @subtotal, @numFmtId, @name]` aggregations; and `rowItems/i` and `colItems/i` carry item type `@t` (default `'data'`, `'default'` subtotal, `'grand'`, `'blank'`), repeated leading slot count `@r`, and child `x/@v` member indices.

Row layout defaults differ between table and field levels: on `pivotTableDefinition`, `@compact` defaults to `true`, `@outline` defaults to `false`, `@outlineData` defaults to `false`, `@compactData` defaults to `true`, and `@indent` defaults to `1`; on `pivotField`, `@compact`, `@outline`, and `@subtotalTop` all default to `true`. These flags select three forms:

- compact (`compact=true`): nests outer and inner row fields in one column offset by `@indent`
- outline (`compact=false` and `outline=true`): places each row field in its own column with hierarchy headers on separate rows
- tabular (`compact=false` and `outline=false`): places each row field in its own column on shared data rows with bottom subtotals

## Grid offsets, totals, and cached cells

`pivotTableDefinition/location` specifies the main body bounding box `@ref`, zero-based offsets `firstHeaderRow`, `firstDataRow`, and `firstDataCol` from the top-left cell of `@ref`, and `rowPageCount`/`colPageCount` (default `0`) sizing the `pageFields` filter area above `@ref`.

Eleven `ST_DataConsolidateFunction` tokens specify aggregations (`average`, `count`, `countNums`, `max`, `min`, `product`, `stdDev`, `stdDevp`, `sum`, `var`, `varp`), defaulting omitted `dataField/@subtotal` to `sum`. Omitted `pivotTableDefinition/@rowGrandTotals` and `@colGrandTotals` both default to `true`. Pre-populated worksheet `sheetData` cells inside `location/@ref` allow read-only viewers to render summaries without recalculating `pivotCacheRecords`.

## Viewer checklist

- Verify `pivotTable` → `pivotCacheDefinition` relationships before reading field metadata.
- Treat `x="-2"` inside `rowFields` or `colFields` as the synthetic `Values` orientation sentinel rather than an array index.
- Default omitted `dataField/@subtotal` to `sum` and omitted `@rowGrandTotals`/`@colGrandTotals` to `true`, and normalize camelCase subtotal names (`countNums`, `stdDev`, `stdDevp`) across formats.
