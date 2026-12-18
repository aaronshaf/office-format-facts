---
id: "sml/xlsx-named-sheet-views-reconciliation"
title: "SpreadsheetML named sheet views — reconciliation (MS-XLSX §2.3.8.1–2.3.8.2)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["nsvFilter", "columnFilter", "sortRule", "AutoFilter", "tableColumn"]
facts: ["sml.xlsxNsvRecon.loadPhase","sml.xlsxNsvRecon.autofilterOwnership","sml.xlsxNsvRecon.matchPriorityIntro","sml.xlsxNsvRecon.matchStepFilterId","sml.xlsxNsvRecon.matchStepTableId","sml.xlsxNsvRecon.matchStepSheetOwned","sml.xlsxNsvRecon.dropUnmatchedFilter","sml.xlsxNsvRecon.columnFilterTableUid","sml.xlsxNsvRecon.columnFilterColIdFallback","sml.xlsxNsvRecon.dropUnmatchedColumnFilter","sml.xlsxNsvRecon.sortRuleTableUid","sml.xlsxNsvRecon.sortRuleColIdFallback","sml.xlsxNsvRecon.dropUnmatchedSortRule","sml.xlsxNsvRecon.tableIdSemantics","sml.xlsxNsvRecon.filterIdShouldMatchUid","sml.xlsxNsvRecon.refAttributeUnused","sml.xlsxNsvRecon.sortRulesOrdering","sml.xlsxNsvRecon.multipleFiltersPerView","sml.xlsxNsvRecon.viewerPipeline","sml.xlsxNsvRecon.failureIsolation"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Named sheet views — reconciliation

**What a viewer does with it:** after all parts load, bind each stored `nsvFilter` to a live AutoFilter, then map column filters and sort rules to concrete columns—dropping anything that no longer matches.

## AutoFilter ownership

- **Table-owned:** `CT_AutoFilter` under `CT_Table` → `tableId` on `nsvFilter` should equal that table’s `id`.
- **Worksheet-owned:** `CT_AutoFilter` directly under the worksheet → `tableId` should be `0`.

## Binding priority (per `nsvFilter`)

1. `filterId` equals AutoFilter `uid`
2. Else non-zero `tableId` equals owning table `id`
3. Else `tableId` is `0` and a sheet-level AutoFilter exists

No match → drop the whole `nsvFilter`. Sibling filters and other views continue independently.

## Column mapping

| Child | Table-owned match | Fallback |
|-------|-------------------|----------|
| `columnFilter` | `id` = `tableColumn` uid → use that column’s `id` | `colId` within `AutoFilter/@ref` |
| `sortRule` | same uid rule | positional `colId` in range |

Unmapped `columnFilter` or `sortRule` children are dropped individually. `sortRules` honor document order (≤64), `sortMethod`, and `caseSensitive` like worksheet `sortState`.

## Pipeline

Load worksheet + tables + namedSheetViews → bind each `nsvFilter` → map columns → apply surviving criteria when the user selects a view, without rewriting unrelated sheet data.