---
id: "odf/spreadsheet-formats"
title: "ODF spreadsheet data styles, named expressions, formulas, and freeze settings"
format: "ODF 1.4 Spreadsheet"
elements: ["number:number-style","style:map","table:named-range","table:formula","config:config-item"]
facts: ["odf.dataStyle.kinds","odf.dataStyle.styleMap","odf.calc.namedExpressions","odf.calc.formulaRelShift","odf.calc.freezeSplit","odf.spreadsheetFormats.viewer"]
tests: ["corpus/ods/s03-number-formats.ods","corpus/ods/s04-shared-formulas-names.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF spreadsheet data styles, named expressions, and freeze settings

**What a viewer does with it:** follow cell `style:data-style-name` references to typed `number:*` elements (and `style:map` branches), read explicit `of:=` formulas per cell, scope `table:named-expressions`, and read optional freeze coordinates from `settings.xml`.

## Data styles and `style:map`

Cell styles reference `number:number-style`, `number:percentage-style`, `number:currency-style`, `number:date-style`, `number:time-style`, `number:boolean-style`, or `number:text-style` via `@style:data-style-name`. Conditional sign branches use `<style:map style:condition="..." style:apply-style-name="..."/>` children.

## Named expressions and formulas

Workbook-global names sit under `office:spreadsheet/table:named-expressions`, while sheet-local names sit under `table:table/table:named-expressions`. OpenFormula strings (`of:=...`) are emitted explicitly on every formula cell using bracketed cell syntax such as `[.A1]` or `[.$A$1]`.

## Freeze splits and viewer checklist

Calc serializes split/freeze states in `settings.xml` (`HorizontalSplitMode` / `VerticalSplitMode` = `2`).

- Apply `style:map` conditions according to typed cell values.
- Collect both workbook-level and sheet-level `table:named-expressions`.
- Read cached `office:value` and inline `text:p` when viewing read-only.
