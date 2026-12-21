---
id: "sml/xlsx-data-validation-ext"
title: "SpreadsheetML data validation — extension rules, formulas, prompts and lists (MS-XLSX)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["dataValidations", "dataValidation", "formula1", "formula2", "f", "sqref", "list", "item", "extLst"]
facts: ["sml.xlsxDvExt.chapterRole","sml.xlsxDvExt.namespace","sml.xlsxDvExt.listNamespace","sml.xlsxDvExt.containerCardinality","sml.xlsxDvExt.containerCountAttribute","sml.xlsxDvExt.containerDisablePrompts","sml.xlsxDvExt.containerPromptPosition","sml.xlsxDvExt.ruleChildOrder","sml.xlsxDvExt.formulaWrapper","sml.xlsxDvExt.formulaGrammar","sml.xlsxDvExt.formulaExternalReference","sml.xlsxDvExt.formula1Presence","sml.xlsxDvExt.formula2Presence","sml.xlsxDvExt.boundsSemantics","sml.xlsxDvExt.listAlternative","sml.xlsxDvExt.attributeEnumDefaults","sml.xlsxDvExt.operatorIgnoredTypes","sml.xlsxDvExt.booleanFlagDefaults","sml.xlsxDvExt.showDropDownSense","sml.xlsxDvExt.errorTitleLimit","sml.xlsxDvExt.errorMessageLimit","sml.xlsxDvExt.promptTitleLimit","sml.xlsxDvExt.promptLimit","sml.xlsxDvExt.uidAttribute","sml.xlsxDvExt.listItemElement","sml.xlsxDvExt.listItemsContainer"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Data validation — extension rules

**What a viewer does with it:** read the per-sheet validation container, build one rule per `dataValidation`, resolve its target ranges, and enforce the rule type, operator, and bounds when a user edits a cell in those ranges. Show the prompt and error alert the rule carries.

## Where the data lives

| Piece | Role |
|-------|------|
| Container | `dataValidations`, one per worksheet |
| Rule | `dataValidation` (`CT_DataValidation`), one per validation binding |
| Vocabulary | 2009 Excel extension namespace (`office/spreadsheetml/2009/9/main`) |
| List helper vocabulary | 2011 Excel list namespace (`office/spreadsheetml/2011/1/ac`) |

The container must hold at least one rule and may hold up to 65534. Its optional `count` attribute is an unsigned integer stating how many rules it should hold.

## Container-level prompt settings

| Attribute | Type | Default | Meaning |
|-----------|------|---------|---------|
| `disablePrompts` | boolean | false | true suppresses every input prompt on the sheet |
| `xWindow`, `yWindow` | unsigned integer, pixels | absent | upper-left corner of the input prompt, relative to the application window; soft maximum 65535 |

## Rule layout

A rule's children are, in order: an optional `formula1`, an optional `formula2`, then exactly one `sqref` naming the target ranges. Each formula wrapper holds exactly one `f` element and nothing else.

Rule attributes and defaults:

| Attribute | Default | Notes |
|-----------|---------|-------|
| `type` | `none` | the validation kind |
| `operator` | `between` | ignored when `type` is `custom`, `list`, or `none` |
| `errorStyle` | `stop` | |
| `imeMode` | `noControl` | |
| `allowBlank` | false | |
| `showDropDown` | false | list rules only |
| `showInputMessage` | false | |
| `showErrorMessage` | false | |
| `uid` | absent | GUID, unique identifier for the rule |

## Formula presence

| Situation | `formula1` | `formula2` |
|-----------|------------|------------|
| `type` is `none` | must not exist | must not exist |
| `between` or `notBetween` operator, type not `custom`, `list`, or `none` | must exist (lower bound) | required (upper bound) |
| Any other operator, or type `custom` | must exist, the only formula | forbidden |
| `list` type | may be replaced by a `list` child; if neither is present, the rule is invalid | forbidden |

- For `between` and `notBetween`, `formula1` is the lesser bound and `formula2` the greater bound. Otherwise `formula1` alone is the comparison operand.
- On a list rule, the `list` child holds a string that gives the first formula for the dropdown. It is used for custom or list rules and only when the items need quoting, and it may stand in for `formula1`.

Formula grammar: the general formula grammar applies, minus infix references, local cell references, bang references and names, array constants, sheet-range references, structure references, and the Python and lambda parameter forms.

External references:

- If `formula1` of a list rule is an external cell reference, the inner `f` must itself be an external cell reference.
- For a non-list rule, `formula1` must not be an external reference that spans more than one cell.
- `formula2` must not be an external reference that spans more than one cell.

## Prompt and alert limits

| Field | Type | Max length (characters) |
|-------|------|-------------------------|
| Error title | string | 32 |
| Error message | string | 225 |
| Prompt title | string | 32 |
| Prompt text | string | 255 |

## List items for form controls

A list box or drop-down form control can carry its own item list: zero or more `item` children (each with a required string `val` attribute), then an optional `extLst`. This is a form-control structure, not a validation rule. When the control's range attribute is present, it takes priority over the item list.

## Viewer checklist

- Match on the 2009 extension namespace for rules, and on the 2011 list namespace for list helpers.
- Check that `formula1` and `formula2` presence matches the type and operator before evaluating a rule.
- For `between` and `notBetween`, take the lower bound from `formula1` and the upper bound from `formula2`.
- Ignore `operator` on `custom`, `list`, and `none` rules.
- Show `showDropDown` only for list rules, where true displays the dropdown and false hides it.
- Honor `disablePrompts` at the container level before showing any input prompt.
- Truncate or reject prompt and alert text beyond the stated character limits.
- For form-control item lists, let the range attribute override the inline items when both exist.
