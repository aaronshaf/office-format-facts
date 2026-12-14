---
id: "sml/tables-filters-print"
title: "OOXML SpreadsheetML Tables, Filters, Conditional Formatting, and Print Setup"
format: "OOXML SpreadsheetML"
elements: ["table","tableParts","tableColumn","autoFilter","filterColumn","row/@hidden","conditionalFormatting","cfRule","definedName","sheetPr","pageSetup","pageSetUpPr","printOptions"]
facts: ["sml.table.part","sml.table.rowBands","sml.autoFilter.hiddenRows","sml.cf.priorityStopIfTrue","sml.print.areaTitles","sml.print.fitToScale","sml.table.columnsAndFormulas","sml.autoFilter.filterColumnTypes","sml.cf.ruleTypesAndDxf","sml.sheetPr.fitToPageSetup","sml.print.printOptionsFlags","sml.tablesFiltersPrint.viewer"]
tests: ["corpus/xlsx/s05-tables-filters-print.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Tables, Filters, CF Rules, and Print Setup

**What a viewer does with it:** resolve structured tables via worksheet `tableParts`, peel off header and active totals rows, omit `row/@hidden="1"` rows for visible summaries, evaluate sorted `cfRule` rules honoring `@stopIfTrue` and differential `@dxfId` styles, resolve sheet-scoped `_xlnm.Print_Area`/`_xlnm.Print_Titles`, and respect `fitToPage`, clamped print scaling, and `printOptions`.

## Structured tables and row filtering

A worksheet links `xl/tables/table*.xml` parts (relationship type suffix `table`) through `worksheet/tableParts/tablePart/@r:id`. On `table`, required attributes are `id`, `displayName`, and `ref`, while defaults are `headerRowCount="1"`, `totalsRowCount="0"`, `totalsRowShown="true"`, and `tableType="worksheet"`. Viewers subtract `headerRowCount` leading rows and active `totalsRowCount` trailing rows (when `totalsRowShown` is enabled) from the outer `@ref` box before slicing interior data rows. `tableColumns/tableColumn` declares `id`, `name`, `totalsRowFunction` (`none`, `sum`, `min`, `max`, `average`, `count`, `countNums`, `stdDev`, `var`, `custom`), `totalsRowLabel`, `dataDxfId`, `totalsRowDxfId`, `calculatedColumnFormula`, and `totalsRowFormula` (when `totalsRowFunction="custom"`), alongside `tableStyleInfo`.

Cached row filtering sets `hidden="1"` on individual `sheetData/row` elements so viewers can omit hidden rows without re-evaluating every predicate. `autoFilter/filterColumn` binds each 0-based `@colId` (relative to the leftmost column of `autoFilter/@ref`, with `showButton` defaulting to `true` and `hiddenButton` to `false`) to one of six filter shapes:

- `filters`: discrete `filter/@val` list, `dateGroupItem` buckets, and `@blank`
- `customFilters`: one or two `customFilter[@operator, @val]` predicates (`equal`, `lessThan`, `lessThanOrEqual`, `notEqual`, `greaterThanOrEqual`, `greaterThan`) joined by `@and` (default `false` = OR)
- `top10`: ranking via `@top` (default `true`), `@percent` (default `false`), `@val`, and `@filterVal`
- `dynamicFilter`: relative date/average token in `@type` (`today`, `thisMonth`, `Q1..Q4`, `M1..M12`, `aboveAverage`, `belowAverage`)
- `colorFilter`: cell/font match via `@dxfId` into `styles/dxfs` and `@cellColor` (default `true`)
- `iconFilter`: conditional icon match via `@iconSet` and `@iconId`

## Conditional formatting and differential styles

`conditionalFormatting/@sqref` binds target ranges to `cfRule` entries evaluated in ascending integer `@priority` order per cell; matching a rule with `@stopIfTrue` set prevents later rules from contributing additional formatting. Rules span 18 `@type` tokens (`expression`, `cellIs`, `colorScale`, `dataBar`, `iconSet`, `top10`, `uniqueValues`, `duplicateValues`, `containsText`, `notContainsText`, `beginsWith`, `endsWith`, `containsBlanks`, `notContainsBlanks`, `containsErrors`, `notContainsErrors`, `timePeriod`, `aboveAverage`), 12 `@operator` tokens (`lessThan`, `lessThanOrEqual`, `equal`, `notEqual`, `greaterThanOrEqual`, `greaterThan`, `between`, `notBetween`, `containsText`, `notContains`, `beginsWith`, `endsWith`), and 6 `cfvo` threshold types (`num`, `percent`, `max`, `min`, `formula`, `percentile`). `cfRule/@dxfId` holds a 0-based index into `styleSheet/dxfs/dxf` for differential font, `numFmt`, fill, alignment, or border overrides.

## Print regions, scaling, and print options

Workbook `definedName` entries `_xlnm.Print_Area` and `_xlnm.Print_Titles` scope to worksheets via 0-based `localSheetId`. On `worksheet/sheetPr/pageSetUpPr`, `fitToPage` defaults to `false` and `autoPageBreaks` defaults to `true`: when `fitToPage` is `false`, printing applies `pageSetup/@scale` (default `100`, bounded to `[10, 400]`); when `fitToPage` is `true`, `pageSetup/@fitToWidth` and `@fitToHeight` (both defaulting to `1`) control pagination, with `0` leaving that axis unconstrained. `worksheet/printOptions` defaults `gridLines`, `headings`, `horizontalCentered`, and `verticalCentered` to `false` and `gridLinesSet` to `true`, printing cell gridlines only when both `gridLines` and `gridLinesSet` are true.

## Viewer checklist

- Exclude `headerRowCount` and active `totalsRowCount` before slicing table data records.
- Omit rows marked `hidden="1"` from visible row counts and filtered summaries.
- Evaluate sorted `cfRule` entries in ascending `@priority` order and halt on matching `@stopIfTrue`.
- Map `_xlnm.Print_Area` by `localSheetId` and clamp manual `pageSetup/@scale` within `10..400` percent.
