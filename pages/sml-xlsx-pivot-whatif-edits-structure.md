---
id: "sml/xlsx-pivot-whatif-edits-structure"
title: "SpreadsheetML PivotTable what-if — edit structure (MS-XLSX §2.3.1)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["pivotEdits", "pivotEdit", "userEdit", "tupleItems", "pivotArea"]
facts: ["sml.xlsxPivotWhatifEd.chapterRole","sml.xlsxPivotWhatifEd.featureGate","sml.xlsxPivotWhatifEd.forbidWhenDisabled","sml.xlsxPivotWhatifEd.definitionPlacement","sml.xlsxPivotWhatifEd.enableEditDefault","sml.xlsxPivotWhatifEd.targetNamespace","sml.xlsxPivotWhatifEd.pivotEditsShape","sml.xlsxPivotWhatifEd.pivotEditChildOrder","sml.xlsxPivotWhatifEd.userEditChoice","sml.xlsxPivotWhatifEd.formulaGrammarRestriction","sml.xlsxPivotWhatifEd.tupleItemsRole","sml.xlsxPivotWhatifEd.tupleItemCardinality","sml.xlsxPivotWhatifEd.tupleItemStringBounds","sml.xlsxPivotWhatifEd.pivotAreaLocator","sml.xlsxPivotWhatifEd.editsVersusChanges","sml.xlsxPivotWhatifEd.dataAreaScope","sml.xlsxPivotWhatifEd.editValueTypeOnLiteral","sml.xlsxPivotWhatifEd.optionalExtensionTail","sml.xlsxPivotWhatifEd.nonWorksheetContrast","sml.xlsxPivotWhatifEd.viewerLoadOrder"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PivotTable what-if — edit structure

**What a viewer does with it:** on OLAP worksheet pivots with `enableEdit` true, read `pivotEdits` under the pivot table definition extension and overlay data-area cells without mutating worksheet storage.

## Feature gate

| Condition | Rule |
|-----------|------|
| `enableEdit` default | false |
| Active editing | `enableEdit` true **and** OLAP pivot cache |
| Disabled | `pivotEdits` / `pivotChanges` MUST NOT appear |
| Non-worksheet chart pivots | editing off; no edit payloads |

## `pivotEdits` / `pivotEdit` shape

- Namespace: `office/spreadsheetml/2009/9/main`
- `CT_PivotEdits`: one or more `pivotEdit` children
- Each `CT_PivotEdit` sequence: `userEdit` → `tupleItems` → `pivotArea` → optional `extLst`

### `userEdit`

Exactly one of:

- `xm:f` formula (SpreadsheetML grammar, **no** bang-reference or bang-name), or
- `editValue` literal with required `valueType`

### Tuple and locator

- `tupleItems`: MDX unique names (1 … 2³¹−1 items, each 1…65,535 chars)
- `pivotArea`: PivotTable rule locating the data-area cell in the view

## Versus `pivotChanges`

`pivotEdits` hold per-cell display overlays; `pivotChanges` (sibling collection) queues OLAP allocation on refresh. Load edits for UI, then process the change queue when refreshing from the provider.