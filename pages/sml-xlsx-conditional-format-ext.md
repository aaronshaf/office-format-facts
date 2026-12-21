---
id: "sml/xlsx-conditional-format-ext"
title: "SpreadsheetML conditional formatting — extension rules, color scales, data bars, icon sets (MS-XLSX §2.6.1–§2.6.2, §2.6.27, §2.6.50)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["conditionalFormattings", "conditionalFormatting", "cfRule", "f", "sqref", "colorScale", "dataBar", "iconSet", "cfvo", "cfIcon", "dxf", "fillColor", "borderColor", "negativeFillColor", "negativeBorderColor", "axisColor", "pivotAreas", "extLst"]
facts: ["sml.xlsxCfExt.chapterRole","sml.xlsxCfExt.namespace","sml.xlsxCfExt.containerCardinality","sml.xlsxCfExt.blockChildOrder","sml.xlsxCfExt.blockPivotFlag","sml.xlsxCfExt.ruleChildOrder","sml.xlsxCfExt.ruleFormulaGrammar","sml.xlsxCfExt.ruleFormulaSemantics","sml.xlsxCfExt.ruleTypeChildBinding","sml.xlsxCfExt.rulePriority","sml.xlsxCfExt.ruleExtensionRecord","sml.xlsxCfExt.ruleIdAttribute","sml.xlsxCfExt.ruleDefaults","sml.xlsxCfExt.ruleStopIfTrueBehavior","sml.xlsxCfExt.ruleActivePresentInvariant","sml.xlsxCfExt.ruleTypeGatedAttributes","sml.xlsxCfExt.ruleTop10Rank","sml.xlsxCfExt.ruleAboveAverageMatrix","sml.xlsxCfExt.cfvoTypeEnum","sml.xlsxCfExt.cfvoXParameterAndFormulaPresence","sml.xlsxCfExt.cfvoFormulaGrammar","sml.xlsxCfExt.cfvoContextLimits","sml.xlsxCfExt.cfvoGteAttribute","sml.xlsxCfExt.colorScaleStructure","sml.xlsxCfExt.iconSetChildren","sml.xlsxCfExt.iconSetDefaults","sml.xlsxCfExt.iconSetTypeEnum","sml.xlsxCfExt.iconSetCustomRule","sml.xlsxCfExt.cfIconAttributes","sml.xlsxCfExt.dataBarChildOrder","sml.xlsxCfExt.dataBarColorPresence","sml.xlsxCfExt.dataBarLengthBounds","sml.xlsxCfExt.dataBarFlagDefaults","sml.xlsxCfExt.dataBarEnums","sml.xlsxCfExt.pivotCfBlock","sml.xlsxCfExt.pivotCfLinkage"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Conditional formatting — extension rules

**What a viewer does with it:** build the sheet's conditional formatting model from the extension tree, resolve each block's range, then evaluate its rules in ascending priority order and paint the matching presentation (color scale, data bar, icon set, or differential format) into each cell.

## Model shape

The extension is a three-tier tree, plus one side branch for pivot-scoped formatting:

| Level | Element | Role |
|-------|---------|------|
| Container | `conditionalFormattings` | Lists one or more blocks; must not be empty |
| Block | `conditionalFormatting` | Binds one target range (`sqref`) to an ordered list of rules |
| Rule | `cfRule` | Selects exactly one presentation kind by its `type` |
| Pivot block | pivot-scoped block | Points back into a rule list by identifier; carries optional `pivotAreas` |

Match on the 2009 Excel extension vocabulary (`office/spreadsheetml/2009/9/main`), not the base SpreadsheetML main namespace.

## Block and rule layout

| Scope | Order or limit |
|-------|----------------|
| Block children | zero or more `cfRule`, then at most one `sqref`, then at most one `extLst` |
| Rule children | up to three `f` formulas, then at most one each of `colorScale`, `dataBar`, `iconSet`, and `dxf`, then at most one `extLst` |
| Rule `priority` | integer greater than zero; unique across every rule in the worksheet part, including extension records; smaller values apply first |
| Rule `id` | optional GUID; links extension records to main rules and pivot blocks to their rule |

Each rule's `type` decides which child is present. A `colorScale`, `dataBar`, or `iconSet` child exists exactly when the matching type is chosen. A `dxf` child must be absent for those three types, and also absent when the rule has no `priority`.

Rule defaults when attributes are omitted: `stopIfTrue` false, `aboveAverage` true, `percent` false, `bottom` false, `equalAverage` false, `activePresent` false.

## Formulas and evaluation

- Rule formulas follow the general formula grammar, minus several reference forms (infix between references, book prefixes, local cell references, array constants, bang references and names, sheet-range references, structure references) and any formula that is just a single-sheet area.
- `cellIs` takes one operand, or two for `between` and `notBetween`.
- For expression and text rules, a zero result hides the formatting and a nonzero result shows it. For color scale, data bar, and icon set rules, a zero result hides the formatting, while a nonzero result or no formula at all shows it.
- `stopIfTrue` controls fall-through. When it is true and the rule matches a cell, lower-priority rules are skipped for that cell; otherwise they keep running.
- `activePresent` is true exactly when the rule has a formula and is a color scale, data bar, or icon set rule.

Attributes that only apply to one rule type:

| Attribute | Only when `type` is |
|-----------|---------------------|
| `operator` | `cellIs` |
| `text` | `beginsWith`, `containsText`, `endsWith`, or `notContainsText` |
| `timePeriod` | `timePeriod` |
| `rank`, `percent`, `bottom` | `top10` |
| `aboveAverage` | `aboveAverage` (with `equalAverage` and `stdDev` read under it; `stdDev` is forbidden when `equalAverage` is true) |

Top-10 rank range: 0 to 100 inclusive when `percent` is true (share of cells in the range); 1 to 1000 inclusive when `percent` is false (cell count). With `bottom` true the lowest values are formatted, otherwise the highest.

Above-average matrix:

| `aboveAverage` | `equalAverage` | Cells formatted |
|----------------|----------------|-----------------|
| true | true | at or above the range average |
| false | true | at or below the range average |
| true | false | above average plus `stdDev` times the standard deviation |
| false | false | below average minus `stdDev` times the standard deviation |

## Threshold objects (`cfvo`)

| `type` | Meaning of the value X |
|--------|------------------------|
| `num` | fixed number X |
| `percent` | range minimum plus X percent of the span to the maximum |
| `max` | largest value in the range |
| `min` | smallest value in the range |
| `formula` | the formula result |
| `percentile` | value at the X-th percentile |
| `autoMin` | smaller of zero and the range minimum |
| `autoMax` | larger of zero and the range maximum |

- X comes from the formula result. With no formula, or a bare numeric constant formula, X is zero. The formula must be absent for `max`, `min`, `autoMin`, and `autoMax`.
- Relative column and row address forms may only appear inside the matching absolute forms in a threshold formula.
- `autoMin` and `autoMax` are valid only inside a data bar.
- Placement limits: in a color scale, the first threshold must not be `max`, the last must not be `min`, and a middle one must be neither. In a data bar, the minimum-length threshold must not be `max` or `autoMax`, and the maximum-length threshold must not be `min` or `autoMin`. In an icon set, each threshold must be neither `max` nor `min`.
- `gte` is only meaningful inside an icon set. It defaults to true (greater-than-or-equal); false means strictly greater-than.

## Color scales

A color scale has a run of `cfvo` children followed by an equal-length run of color children. The count is two or three. Pairing is positional: the first threshold and color mark the start; with two entries the second marks the end, and with three the second marks the midpoint and the third marks the end.

## Icon sets

| Item | Rule |
|------|------|
| `cfvo` count | prose requires three to five; the schema permits two or more; enforce the stricter three-to-five reading |
| First threshold | ignored |
| `cfIcon` | zero to five, only in a custom set |
| Defaults | set `3TrafficLights1`, `showValue` true, `reverse` false, `custom` false; the `percent` attribute is undefined and must be ignored |

- The set name comes from a fixed list of 21 names, plus `NoIcons`, which draws nothing.
- Custom sets: when `custom` is true, there must be one `cfIcon` per threshold, and the listed icons replace the named set; `reverse` is ignored.
- Each `cfIcon` names a set and an `iconId`. The `iconId` upper bound depends on the set size: 2 for three-icon sets, 3 for four-icon sets, 4 for five-icon sets, and 0 for `NoIcons`.

## Data bars

- Children: exactly two `cfvo` (minimum length, then maximum length), then optional `fillColor`, `borderColor`, `negativeFillColor`, `negativeBorderColor`, and `axisColor`, in that order.
- Color presence: `fillColor` exists only when the rule has a `priority`; `borderColor` only when `border` is true; `negativeFillColor` only when `negativeBarColorSameAsPositive` is false; `negativeBorderColor` only when border is true and `negativeBarBorderColorSameAsPositive` is false; `axisColor` only when `axisPosition` is not `none`.
- Length bounds are unsigned percentages of cell width with `0 <= minLength <= maxLength <= 100`. The defaults are 10 and 90. When an extension record exists and the main record uses 0 and 100, the extension copy uses 10 and 90; otherwise it repeats the main values.
- Flag defaults: `showValue` true, `border` false, `gradient` true, `negativeBarColorSameAsPositive` false, `negativeBarBorderColorSameAsPositive` true.
- `direction` is `context`, `leftToRight`, or `rightToLeft` (default `context`, which defers to the surrounding layout).
- `axisPosition` is `automatic`, `middle`, or `none` (default `automatic`, which computes the zero line).

## Extension records for data bars

A rule with no `priority` but with an `id` is an extension record. It must carry a `dataBar` child, and it supplies extra data-bar settings for the main rule with the same `id`. If neither `priority` nor `id` is present, or the `id` matches no main rule, the record and its `dataBar` are ignored. When `priority` is present, `id` is ignored.

## Pivot-scoped blocks

| Item | Rule |
|------|------|
| `pivot` flag on a block | true means the range covers only cells inside a PivotTable data area; false means it may cover cells outside one |
| Children | optional `pivotAreas`, then optional `extLst` |
| `scope` | default `selection` |
| `type` | default `none`; allowed values are absent or `none` |
| `priority` | optional unsigned integer, minimum 1 |
| `id` | GUID, required |

When a pivot block sets `priority`, a rule with that priority must exist, must be the rule named by the block's `id`, and must sit under a block whose `pivot` flag is true.

## Viewer checklist

- Match elements on the 2009 extension namespace and keep the block, rule, and pivot-block tiers separate.
- Sort rules by `priority` across the whole worksheet part, including extension records, before evaluating.
- Honor `stopIfTrue` when deciding whether a cell continues to lower-priority rules.
- Pair color scale thresholds and colors by position; apply icon set defaults and ignore the `percent` attribute.
- Enforce the threshold placement limits per presentation kind before drawing.
- Attach data-bar extension records to their main rule by `id`, and only when `priority` is absent.
- Hide formatting when an expression or text rule's formula yields zero; for color scale, data bar, and icon set rules, hide only on a zero result, since a nonzero result or no formula at all shows them.
