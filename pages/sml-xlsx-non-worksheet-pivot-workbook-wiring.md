---
id: "sml/xlsx-non-worksheet-pivot-workbook-wiring"
title: "SpreadsheetML Non-Worksheet PivotTable — workbook wiring (MS-XLSX §2.3.3)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["pivotTableReferences", "pivotTableReference", "pivotTableData", "pivotTableServerFormats"]
facts: ["sml.xlsxNwpWb.chapterRole","sml.xlsxNwpWb.workbookOnlyRef","sml.xlsxNwpWb.chartConsumer","sml.xlsxNwpWb.extLstUri","sml.xlsxNwpWb.registryElement","sml.xlsxNwpWb.registryCap","sml.xlsxNwpWb.refElement","sml.xlsxNwpWb.locationAnchor","sml.xlsxNwpWb.noWhatIf","sml.xlsxNwpWb.uniqueName","sml.xlsxNwpWb.cacheIdMatch","sml.xlsxNwpWb.noConditionalFormats","sml.xlsxNwpWb.ridRequired","sml.xlsxNwpWb.vocabNamespace","sml.xlsxNwpWb.pivotTableDataPairing","sml.xlsxNwpWb.serverFormatsScope","sml.xlsxNwpWb.discoveryOrder","sml.xlsxNwpWb.worksheetPivotContrast","sml.xlsxNwpWb.invalidSheetRel","sml.xlsxNwpWb.summaryGate"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Non-Worksheet PivotTable — workbook wiring

**What a viewer does with it:** discover chart-only pivots from the workbook extension registry, validate each referenced pivot part, then load `pivotTableData` for values.

## Registry on the workbook

| Piece | Role |
|-------|------|
| Extension URI | `A2CB5862-8E78-49c6-8D9D-AF26E26ADB89` → `pivotTableReferences` |
| Container | `CT_PivotTableReferences` with fewer than 231 `pivotTableReference` children |
| Each entry | required `r:id` to a PivotTable part that MUST be Non-Worksheet |

Non-Worksheet pivots MUST only be referenced from the workbook, not from worksheet relationships.

## Pivot part profile

Referenced `pivotTableDefinition` parts MUST satisfy:

- `location/@ref` begins with `A1`
- `enableEdit` absent or false; no pivot edits/changes markup
- `name` unique across all workbook pivots
- matching `cacheId` in `pivotCaches`
- no conditional-formats block on the definition

## Value grid

Summarized cells for these pivots come from the `pivotTableData` extension, optionally paired with workbook-level `pivotTableServerFormats`. Worksheet cell tables are not the data source.