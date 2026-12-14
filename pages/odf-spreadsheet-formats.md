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

**What a viewer does with it:** follow cell `@table:style-name` -> `@style:data-style-name` references to typed `number:*` elements (and ordered `style:map` branches), read explicit self-contained `of:=` formulas per cell, scope `table:named-expressions`, and inspect `settings.xml` for freeze/split coordinates.

## Data styles, `style:map`, and cell properties

Cell styles (`table:table-cell/@table:style-name`) reference `number:number-style`, `number:percentage-style`, `number:currency-style`, `number:date-style`, `number:time-style`, `number:boolean-style`, or `number:text-style` via `@style:data-style-name`. Pattern children include:

- numeric: `number:number` (`@number:decimal-places`, `@number:min-integer-digits`, `@number:grouping`), `number:scientific-number`, `number:fraction`
- currency and percent: `number:currency-symbol` (`@number:language`, `@number:country`), literal `%` via `number:text` inside `number:percentage-style`
- date and time: `number:year`, `number:month`, `number:day`, `number:day-of-week`, `number:hours`, `number:minutes`, `number:seconds`, `number:am-pm`
- boolean and text: `number:boolean`, `number:text` (literal run), `number:text-content` (input string slot)

Conditional formatting branches evaluate child `<style:map style:condition="value() OP number" style:apply-style-name="..."/>` predicates (`=`, `!=`, `<`, `<=`, `>`, `>=`) in XML document order, dispatching to the first matching `@style:apply-style-name` and falling back to the host `number:*` data style when none match. On `style:table-cell-properties`, wrapping and orientation use `fo:wrap-option` (`no-wrap`, `wrap`), `style:shrink-to-fit`, `style:rotation-angle` (CCW in `deg`/`rad`/`grad` or unitless degrees), `style:rotation-align` (`none`, `bottom`, `top`, `center`), and `style:vertical-align` (`automatic`, `top`, `middle`, `bottom`), alongside `fo:border`/`fo:border-*` edges and `style:diagonal-bl-tr`/`style:diagonal-tl-br`.

## Named expressions, formulas, and value-type dispatch

Workbook-global names sit under `office:spreadsheet/table:named-expressions`, while sheet-local names sit under `table:table/table:named-expressions` and shadow global entries with the same name. `table:named-range` carries `@table:name`, `@table:cell-range-address`, `@table:base-cell-address`, and `@table:range-usable-as` (`none` default or whitespace-separated `print-range`, `filter`, `repeat-row`, `repeat-column`), whereas `table:named-expression` stores `@table:name`, `@table:expression` (`of:=...`), and `@table:base-cell-address`.

OpenFormula strings (`table:formula` prefixed with `'of:='`) are emitted explicitly on every formula cell using bracketed syntax (`[.A1]`, `[.$A$1]`), without OOXML-style master/follower `@si` omission. `table:table-cell/@office:value-type` dispatches among `@office:value` (`float`, `percentage`), `@office:value` + `@office:currency` (`currency`), `@office:date-value` (`date`), `@office:time-value` (`time`), `@office:boolean-value` (`boolean`), and `@office:string-value` or child `text:p` (`string`). Static viewers render cached inline `text:p` directly, while recalculating engines format typed attributes through `@style:data-style-name`.

## Freeze splits and viewer checklist

In LibreOffice Calc, `settings.xml` serializes per-sheet freeze/split states under `ooo:view-settings` -> `Views` -> indexed entry -> `Tables` -> sheet-named `config-item-map-entry` using `HorizontalSplitMode`/`VerticalSplitMode` (`0`=unsplit, `1`=movable pixel split, `2`=frozen column/row count, `SplitPosition >= 0`), `HorizontalSplitPosition`/`VerticalSplitPosition`, `ActiveSplitRange`, and `PositionLeft`/`PositionRight`/`PositionTop`/`PositionBottom`.

- Follow `table:style-name` -> `style:data-style-name` and evaluate child `style:map` conditions in document order.
- Collect both workbook-level `office:spreadsheet/table:named-expressions` and sheet-local `table:table/table:named-expressions`.
- Treat each cell `table:formula` as self-contained rather than reconstructing shared-id inheritance, and render cached `text:p` for read-only viewing.
