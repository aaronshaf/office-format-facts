---
id: "sml/conditional-formatting-dxf"
title: "SpreadsheetML conditional formatting rules and differential styles (dxf)"
format: "xlsx"
elements: ["conditionalFormatting","cfRule","formula","colorScale","dataBar","iconSet","cfvo","dxfs","dxf","patternFill"]
facts: ["sml.cf.sqrefMultiRange","sml.cf.ruleTypeEnum18","sml.cf.priorityAndStopIfTrue","sml.cf.cellIsOperators","sml.cf.expressionTopLeftAnchor","sml.cf.colorScaleInterpolation","sml.cf.dataBarBounds","sml.cf.iconSetPresetsAndFlags","sml.cf.top10AndAboveAverage","sml.cf.timePeriodBuckets","sml.cf.dxfsTableAndId","sml.cf.dxfPartialMergePrecedence","sml.cf.dxfSolidFillBgColorQuirk","sml.cf.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML conditional formatting and differential styles (`dxf`)

**What a viewer does with it:** split `conditionalFormatting/@sqref` into target cell regions, evaluate each `cfRule` in ascending `@priority` order (stopping on `@stopIfTrue`), compute relative-anchored expressions or `cfvo` scales/bars/icons, and merge `dxfs/dxf` patches over base `cellXf` styles while handling the `dxf` solid fill `bgColor` quirk.

## Target ranges, rule types, and priority

Each worksheet `<conditionalFormatting>` block carries a whitespace-separated `@sqref` list of one or more A1 coordinates or ranges (for example `B2:B10 D2:E8`) and an optional `@pivot` flag for PivotTable-bound rules. Overlapping blocks contribute all matching rules to a cell's sorted evaluation queue.

`<cfRule/@type>` spans 18 types: `expression`, `cellIs`, `colorScale`, `dataBar`, `iconSet`, `top10`, `uniqueValues`, `duplicateValues`, `containsText`, `notContainsText`, `beginsWith`, `endsWith`, `containsBlanks`, `notContainsBlanks`, `containsErrors`, `notContainsErrors`, `timePeriod`, and `aboveAverage`. Text-matching types pair `@text` with a generated `<formula>`; blank and error rules inspect empty or `#` error states; `uniqueValues` and `duplicateValues` compare across the full `sqref` union.

Every `<cfRule>` carries a positive integer `@priority` (with `1` highest and unique ranks across the sheet). `@stopIfTrue` defaults to `false`; when `true` and a `dxf`-backed rule matches, lower-priority `dxf` overlays are skipped for that cell.

## Value comparisons, expressions, rankings, and dates

- **`cellIs`:** uses `@operator` with 1 `<formula>` for `lessThan`, `lessThanOrEqual`, `equal`, `notEqual`, `greaterThanOrEqual`, `greaterThan`, `containsText`, `notContains`, `beginsWith`, `endsWith`, or 2 inclusive `<formula>` bounds for `between` and `notBetween`.
- **`expression`:** unanchored A1 references inside `<formula>` anchor to the top-left cell of the first range token in `@sqref`, shifting by cell offset while `$`-locked row/column coordinates remain fixed. Boolean `TRUE` or non-zero numeric results trigger the rule.
- **`top10` and `aboveAverage`:** `top10` defaults to `@top="1"`, `@percent="0"`, `@rank="10"`. `aboveAverage` defaults to `@aboveAverage="1"`, `@equalAverage="0"`, `@stdDev="0"` (supporting `0..3` sample standard deviations).
- **`timePeriod`:** `@timePeriod` selects `today`, `yesterday`, `tomorrow`, `last7Days`, `thisMonth`, `lastMonth`, `nextMonth`, `thisWeek`, `lastWeek`, or `nextWeek` against the workbook date epoch.

## Scales, data bars, and icon sets (`cfvo`)

`<cfvo>` thresholds accept `@type` values `num`, `percent`, `max`, `min`, `formula`, and `percentile`.

- **`colorScale`:** pairs 2 `<cfvo>` stops with 2 `<color>` entries or 3 `<cfvo>` stops (min, midpoint, max) with 3 `<color>` entries, clamping out-of-range values and linearly interpolating RGB channels between stops.
- **`dataBar`:** defaults `@minLength="10"`, `@maxLength="90"`, and `@showValue="1"`, pairing 2 `<cfvo>` bounds with one `<color>`. Setting `@showValue="0"` hides text while keeping the bar.
- **`iconSet`:** defaults `@iconSet="3TrafficLights1"`, `@showValue="1"`, `@percent="1"`, `@reverse="0"`, and `@gte="1"` (`>=` vs strict `>`). Standard presets cover 3-icon (`3Arrows`, `3ArrowsGray`, `3Flags`, `3TrafficLights1`, `3TrafficLights2`, `3Signs`, `3Symbols`, `3Symbols2`), 4-icon (`4Arrows`, `4ArrowsGray`, `4RedToBlack`, `4Rating`, `4TrafficLights`), and 5-icon (`5Arrows`, `5ArrowsGray`, `5Rating`, `5Quarters`) sets.

## Differential styles (`dxfs/dxf`) and solid-fill quirk

`cfRule/@dxfId` is a zero-based index into `styleSheet/dxfs/dxf` inside `xl/styles.xml`. Each `<dxf>` acts as a sparse patch rather than a complete `cellXf` replacement: only explicitly present sub-properties across `font`, `numFmt`, `fill`, `alignment`, `border`, and `protection` override the base cell style, with higher-priority matching rules winning per sub-property when multiple rules stack.

Unlike normal `cellXfs` fills where `patternType="solid"` paints `fgColor` and ignores `bgColor`, Excel writes solid conditional-format highlight colors in `bgColor` inside `dxf/fill/patternFill[@patternType="solid"]`. Viewers should inspect `bgColor` first inside `dxf` solid pattern fills and fall back to `fgColor` if absent.

## Viewer checklist

- Split `conditionalFormatting/@sqref` on whitespace into all target ranges and honor `@pivot` when set.
- Sort active `cfRule` entries per cell by ascending `@priority` (`1` highest) and stop after matching `@stopIfTrue="1"`.
- Anchor `expression` and formula-based rule references to the top-left cell of the first `sqref` range before offsetting per cell.
- Check `cellIs` `@operator` formula counts (2 for `between`/`notBetween`, 1 otherwise) and evaluate `colorScale`, `dataBar`, and `iconSet` `cfvo` thresholds.
- Apply `cfRule/@dxfId` as a sparse sub-property overlay onto base `cellXf` and prefer `bgColor` for `dxf` solid `patternFill`.
