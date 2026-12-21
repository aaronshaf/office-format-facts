---
id: "sml/oi29500-pivot-table-definition"
title: "SpreadsheetML PivotTable definition: MS-OI29500 notes for Excel behaviour (Part 1 §18.10)"
format: "Office Open XML SpreadsheetML (pivotTableDefinition part)"
elements: ["pivotTableDefinition","pivotTableStyleInfo","location","pivotFields","pivotField","items","item","autoSortScope","dataField","pageFields","pageField","pageItem","colItems","field","i","pivotHierarchies","pivotHierarchy","colHierarchiesUsage","colHierarchyUsage","rowHierarchyUsage","filter","sortByTuple","chartFormat","conditionalFormat","format","reference","serverFormat"]
facts: ["sml.oi29500PivotTableDefinition.pivotTableDefaultsAndFlags","sml.oi29500PivotTableDefinition.pivotTableStringCapsAndIndent","sml.oi29500PivotTableDefinition.pivotTableStyleInfoDefaults","sml.oi29500PivotTableDefinition.locationBoundsAndRef","sml.oi29500PivotTableDefinition.pivotFieldsAndCoreBehavior","sml.oi29500PivotTableDefinition.pivotFieldCrossReferences","sml.oi29500PivotTableDefinition.pivotFieldOlapAndUiCaps","sml.oi29500PivotTableDefinition.pivotFieldSubtotalItems","sml.oi29500PivotTableDefinition.itemsAndItemSemantics","sml.oi29500PivotTableDefinition.autoSortScopeRules","sml.oi29500PivotTableDefinition.dataFieldIndexingAndBase","sml.oi29500PivotTableDefinition.pageFieldsAndPageItem","sml.oi29500PivotTableDefinition.axisFieldsAndRowColItems","sml.oi29500PivotTableDefinition.pivotHierarchiesAndHierarchy","sml.oi29500PivotTableDefinition.axisHierarchiesUsage","sml.oi29500PivotTableDefinition.filterAndSortByTuple","sml.oi29500PivotTableDefinition.formatsAndConditionalFormatting","sml.oi29500PivotTableDefinition.pivotAreaReference","sml.oi29500PivotTableDefinition.serverFormatCultureAndLimits"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML PivotTable definition

**What a viewer does with it:** read the PivotTable definition with Excel's inverted booleans, cross-part index rules, OLAP vs. non-OLAP splits, and formatting/filter bindings.

## Table properties, style, and location

`pivotTableDefinition` defaults `dataPosition` to 0, `autoFormatId` to 1 (valid `0..20` or `4097..4117`), and all six `apply*Formats` flags to 0. Three flags invert the standard sense: `asteriskTotals="1"` hides asterisks, `preserveFormatting="1"` keeps formatting on refresh, and `immersive="1"` leaves immersive mode active. `indent` spans `0..127` (`indent + 1` steps, with `127` meaning unindented), and `pageWrap` caps at 255. On `pivotTableStyleInfo`, the four display booleans default to 0, `showLastColumn` is ignored, and `name` caps at 255 characters. `location/@ref` covers the PivotTable grid excluding page fields, and `firstHeaderRow` cannot exceed `firstDataRow`.

## Pivot fields, items, and sorting

`pivotFields` matches `cacheFields` length for non-OLAP tables and stays at or below it for OLAP. On `pivotField`, `axisValues` is forbidden, `numFmtId` defaults to 0, `nonAutoSortDefault="true"` runs a simple data sort, `?` in `subtotalCaption` expands to the field name, and every enabled subtotal flag (plus `defaultSubtotal` when true or absent) requires a matching `item` child. Non-OLAP fields require false for `hideNewItems`, `showPropAsCaption`, `showPropCell`, and `showPropTip`, whereas OLAP fields forbid `showAll="true"`, ignore `includeNewItemsInFilter` and `dragTo*`, and let `mp/@showTip` and `mp/@showCell` override `pivotField` tooltip settings.

Inside `items` (`@count` counts the field's items), `t="default"` entries come first, `blank` and `grand` are disallowed, `item/@x` indexes `sharedItems`, `item/@sd` means expanded (details shown), and `item/@s` marks manual filtering on OLAP tables. `autoSortScope` is forbidden when `pivotField/@sortType` is `manual`.

## Data fields, page fields, and axis tuples

`dataField/@fld` indexes `pivotFields`; when `showDataAs` computes differences or percentages, `baseField` indexes `pivotFields` and `baseItem` uses `1048828` (previous), `1048829` (next), or a `baseField` item index. `pageFields` caps at 256 children; `pageField/@item` is barred on OLAP and multi-select fields, where filtering moves to `pivotField` or `pivotHierarchy`.

Row and column `field` entries are explicit and unique (`-2` or a `pivotField` index). `colItems` caps at 1048576 `i` tuples; within `i`, `r` shifts the axis offset into `rowFields` or `colFields`, and `x/@v` uses `1048832` for blank slots or indexes `dataFields` (when axis `x` is `-2`) or `pivotField/items`.

## OLAP hierarchies, filters, formatting, and references

`pivotHierarchies` must contain `cacheHierarchy` count plus `kpi` count children; `pivotHierarchy/@includeNewItemsInFilter` flips member and `item[@s=1]` logic between exclude (`1`) and include (`0`). `colHierarchiesUsage` caps at 16384 items, and axis hierarchy usages forbid duplicates while allowing `-2` for the data hierarchy. `filter/@iMeasureFld >= pivotFields` count prevents loading; `sortByTuple` guides `set` sorting.

`chartFormat/@format` indexes a Chart `pivotFmt` rather than `dxf`; `conditionalFormat/@priority` pairs with a worksheet `conditionalFormatting[@pivot="true"]` `cfRule`; `format/@action` drops `Drill` and `Formula`. On `reference`, `field="4294967294"` targets `dataFields`, while `cacheIndex` switches between `pivotFields/items` (`0`) and `cacheFields/sharedItems` (`1`). Finally, `serverFormat` allows only one of `culture` (up to 31 chars, OS/Office-recognized BCP-47 tags from `af-ZA` through `yo-NG`) or `format` (up to 65535 chars).

## Viewer checklist

- Apply Excel's readings for `asteriskTotals`, `preserveFormatting`, `immersive`, `indent=127`, and `item/@sd`.
- Resolve `dataField/@fld`, `item/@x`, `i/x/@v`, and `reference/@field` against the exact target collection (`pivotFields`, `sharedItems`, or `dataFields`).
- Enforce `pivotHierarchies` counts, `includeNewItemsInFilter` semantics, and unique axis hierarchy usages.
- Reject `serverFormat` carrying both `culture` and `format`, or unrecognized `culture` tags.
