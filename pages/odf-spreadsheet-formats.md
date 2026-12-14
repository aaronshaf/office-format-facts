---
id: "odf/spreadsheet-formats"
title: "ODF spreadsheet data styles, named expressions, formulas, and freeze settings"
format: "ODF 1.4 Spreadsheet"
elements: ["number:number-style","style:map","style:table-cell-properties","table:named-range","table:named-expression","table:formula","config:config-item"]
facts: ["odf.dataStyle.kinds","odf.dataStyle.styleMap","odf.calc.namedExpressions","odf.calc.formulaRelShift","odf.calc.freezeSplit","odf.dataStyle.patternChildren","odf.dataStyle.mapConditions","odf.cellStyle.alignmentBorders","odf.calc.namedRangeVsExpr","odf.calc.loViewSplitConfig","odf.calc.valueTypeFormatDispatch","odf.spreadsheetFormats.viewer"]
tests: ["corpus/ods/s03-number-formats.ods","corpus/ods/s04-shared-formulas-names.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF spreadsheet data styles, named expressions, and freeze settings

**What a viewer does with it:** follow cell `style:data-style-name` references to typed `number:*` elements (and `style:map` branches), read explicit `of:=` formulas per cell, scope `table:named-expressions`, and read optional freeze coordinates from `settings.xml`.

## Data styles, `style:map`, and cell properties

Cell styles reference `number:number-style`, `number:percentage-style`, `number:currency-style`, `number:date-style`, `number:time-style`, `number:boolean-style`, or `number:text-style` via `@style:data-style-name`. These elements compose `number:number`, `number:currency-symbol`, `number:year`/`month`/`day`/`hours`/`minutes`/`seconds`, `number:boolean`, `number:text`, and `number:text-content` tokens. Conditional branches evaluate `<style:map style:condition="value()>=0" style:apply-style-name="..."/>` in document order before falling back to the host style.

On `style:table-cell-properties`, wrapping and orientation use `fo:wrap-option`, `style:shrink-to-fit`, `style:rotation-angle`, `style:rotation-align`, and `style:vertical-align`, alongside `fo:border-*` edges and `style:diagonal-bl-tr`/`tl-br`.

## Named expressions, formulas, and value types

Workbook-global names sit under `office:spreadsheet/table:named-expressions`, while sheet-local names sit under `table:table/table:named-expressions` and shadow global entries with matching names. `table:named-range` carries `@table:cell-range-address` and `@table:range-usable-as`, whereas `table:named-expression` stores `@table:expression`. OpenFormula strings (`of:=...`) are emitted explicitly on every formula cell using bracketed cell syntax such as `[.A1]` or `[.$A$1]`. `table:table-cell/@office:value-type` dispatches among `office:value`, `office:date-value`, `office:time-value`, `office:boolean-value`, and `office:string-value`, while static viewers prefer cached inline `text:p`.

## Freeze splits and viewer checklist

Calc serializes per-sheet split and freeze states in `settings.xml` under `ooo:view-settings` -> `Views` -> `Tables` (`HorizontalSplitMode`/`VerticalSplitMode` `0`=none, `1`=pixel split, `2`=frozen rows/columns, plus `HorizontalSplitPosition`/`VerticalSplitPosition` and active pane coordinates).

- Apply `style:map` conditions according to typed cell values.
- Collect both workbook-level and sheet-level `table:named-expressions`.
- Read cached `office:value` and inline `text:p` when viewing read-only.
