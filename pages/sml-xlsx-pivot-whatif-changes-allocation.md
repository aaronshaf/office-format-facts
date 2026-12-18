---
id: "sml/xlsx-pivot-whatif-changes-allocation"
title: "SpreadsheetML PivotTable what-if — OLAP allocation (MS-XLSX §2.3.1)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["pivotChanges", "pivotChange", "editValue", "allocationMethod"]
facts: ["sml.xlsxPivotWhatifAlloc.chapterRole","sml.xlsxPivotWhatifAlloc.changesWrapper","sml.xlsxPivotWhatifAlloc.orderingSemantics","sml.xlsxPivotWhatifAlloc.refreshHandshake","sml.xlsxPivotWhatifAlloc.postRefreshOutcome","sml.xlsxPivotWhatifAlloc.changeChildOrder","sml.xlsxPivotWhatifAlloc.editValuePayload","sml.xlsxPivotWhatifAlloc.valueTypeEnumeration","sml.xlsxPivotWhatifAlloc.editValueStringBounds","sml.xlsxPivotWhatifAlloc.allocationMethodAttribute","sml.xlsxPivotWhatifAlloc.allocationDefault","sml.xlsxPivotWhatifAlloc.methodEqualAllocation","sml.xlsxPivotWhatifAlloc.methodEqualIncrement","sml.xlsxPivotWhatifAlloc.methodWeightedAllocation","sml.xlsxPivotWhatifAlloc.methodWeightedIncrement","sml.xlsxPivotWhatifAlloc.weightExpressionForbidden","sml.xlsxPivotWhatifAlloc.weightExpressionBounds","sml.xlsxPivotWhatifAlloc.tupleBindingOnChange","sml.xlsxPivotWhatifAlloc.siblingPlacement","sml.xlsxPivotWhatifAlloc.viewerRefreshPipeline"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PivotTable what-if — OLAP allocation

**What a viewer does with it:** serialize `pivotChange` rows in document order, send them with allocation metadata to the OLAP provider on refresh, then reload summarized data-area values.

## Change list

`CT_PivotChanges` contains one or more `pivotChange` elements. **Order matters** — it is the allocation designation order during refresh.

Each `pivotChange` carries:

| Piece | Role |
|-------|------|
| `editValue` | Typed replacement (`valueType` + string payload 1…32,767 chars) |
| `tupleItems` | MDX unique names for the affected cube tuple |
| `allocationMethod` | How the provider spreads the edit (default `equalAllocation`) |
| `weightExpression` | Optional OLAP weight (see rules below) |

## `ST_AllocationMethod`

| Token | Meaning |
|-------|---------|
| `equalAllocation` | Equal spread of the edited total |
| `equalIncrement` | Uniform increment per contributor |
| `weightedAllocation` | Weighted spread (needs `weightExpression`) |
| `weightedIncrement` | Weighted increment (needs `weightExpression`) |

`weightExpression` MUST NOT appear for `equalAllocation` or `equalIncrement`. When present, length is 0…65,535 characters.

## Refresh pipeline

1. Confirm OLAP sourcing and `enableEdit`.
2. Walk `pivotChange` rows in XML order; attach `allocationMethod` and optional weights.
3. Submit to the OLAP provider; wait for write-back.
4. Refresh aggregates so the data area reflects allocated values, then reconcile any `pivotEdit` display overlays.

`valueType` allowed values: `number`, `dateTime`, `string`, `boolean`, `error`.