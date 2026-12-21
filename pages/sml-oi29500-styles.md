---
id: "sml/oi29500-styles"
title: "SpreadsheetML styles: MS-OI29500 notes for Excel behaviour (Part 1 §18.8)"
format: "Office Open XML SpreadsheetML (styles part)"
elements: ["styleSheet","numFmts","numFmt","fonts","font","fills","fill","patternFill","gradientFill","stop","borders","border","cellStyleXfs","cellXfs","xf","alignment","protection","cellStyles","cellStyle","dxfs","tableStyles","tableStyle","tableStyleElement","colors","indexedColors","mruColors","bgColor","fgColor","start","end","left","right","name","family","charset","scheme","i","strike","condense","extend","outline","shadow","u","vertAlign","sz","color"]
facts: ["sml.oi29500Styles.alignmentValueLimits","sml.oi29500Styles.alignmentDefaults","sml.oi29500Styles.colorTypePriority","sml.oi29500Styles.borderEdgeNames","sml.oi29500Styles.borderAndProtectionDefaults","sml.oi29500Styles.collectionOccurrenceCaps","sml.oi29500Styles.fillsReservedSlots","sml.oi29500Styles.cellStyleLimitsAndBuiltins","sml.oi29500Styles.cellXfDefinesFormatting","sml.oi29500Styles.xfApplyFlagDefaults","sml.oi29500Styles.fontChildSequence","sml.oi29500Styles.fontNameAndFamily","sml.oi29500Styles.gradientRanges","sml.oi29500Styles.numFmtBuiltInIds","sml.oi29500Styles.numFmtSectionsAndTokens","sml.oi29500Styles.numFmtCountLengthAndIdScope","sml.oi29500Styles.styleSheetCompleteness","sml.oi29500Styles.tableStyleLimitsAndBuiltins"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML styles

**What a viewer does with it:** resolve a cell's look from its `cellXfs` entry, apply Excel's defaults for missing attributes, and render number formats with Office's built-in codes and section rules rather than the sample codes in the standard.

## Cell formats and style inheritance

Only the `cellXfs` record decides the formatting a cell gets. The `cellStyleXfs` record it points to matters only through the `apply*` flags. Those flags default to true in `cellStyleXfs` and to false in `cellXfs`. A false flag lets later edits to the parent style reach the cell, while a true flag keeps local formatting. Local values that differ from the parent must be flagged true. The combined count of `cellXfs` entries and non-built-in `cellStyleXfs` entries is capped at 65430.

`cellStyle` names are unique and at most 255 characters long. `builtinId` runs from 0 through 53, and built-in IDs 12, 13, and 14 are Emphasis 1, 2, and 3. `iLevel` (0 through 7) is honored only on the RowLevel and ColLevel built-ins.

## Alignment, protection, and borders

Alignment `textRotation` accepts 0 through 180, and the value 255 means stacked vertical text. `indent` is capped at 255, and `readingOrder` takes 0, 1, or 2. Omitted alignment attributes default to general horizontal, bottom vertical, and no wrap, indent, rotation, or shrink. Cells are locked and visible unless `protection` says otherwise. Diagonal borders stay off unless named. Excel writes the leading and trailing edges as `left` and `right`, though it reads `start` and `end`.

## Fonts, fills, and colors

`font` children must be written in Excel's own order rather than the schema's free choice. Italic and strike come first, and scheme comes last; the full order lives in the `sml.oi29500Styles.fontChildSequence` fact. Font names are capped at 31 characters, and `family` is a font family class from 0 through 5, not a character set.

The first two fill slots have fixed meanings that Excel does not let a file redefine. Gradient angles are doubles, and gradient stop positions are clamped to the range 0 through 1. When a color carries several type attributes, Excel ranks them auto, then indexed, then rgb, then theme, and keeps only the top-ranked type on a round trip.

## Number formats

Office's built-in codes differ from the standard's samples for IDs 14, 22, 37 through 40, 47, and 55. Format codes are limited to fewer than 255 characters, and Office can save more than 206 custom formats but cannot load the extras. `numFmtId` is meaningful only inside a `numFmts` container.

In a three-section format, the sections cover positive numbers, negative numbers, and zero. `&` prints as a literal. The percent sign scales every numeric value by 100, not only values between 0 and 1. A slash is a fraction bar only between digit placeholders. Only `E+` and `E-` select scientific notation. Date codes `e` and `ee` produce four-digit years outside the Japanese and Traditional Chinese locales.

## Collections and table styles

Each style collection has an occurrence cap. Borders and fills need at least one entry and at most 65430, and fonts at most 65491. `dxfs` is effectively unbounded. The color lists cap `indexedColors` at 64 entries and `mruColors` at 10. A `styleSheet` may omit every child in the schema, but any collection the workbook references must exist.

Built-in table styles are not written into `tableStyles`, which holds only user-defined styles. Those are capped at 28, each named with 1 through 255 characters. `tableStyleElement` sizes run from 1 through 9, and the default table and pivot style names are each 1 through 255 characters.

## Viewer checklist

- Resolve cell formatting from `cellXfs` and treat missing `apply*` flags as false there, true in `cellStyleXfs`.
- Keep `textRotation` 255 as vertical text, and clamp `indent` to 255 and gradient positions to 0 through 1.
- Map `start` and `end` to `left` and `right`, and emit font children in the fixed sequence.
- Use Office's built-in number format codes, the three-section rule, and the `e`/`ee` year rule.
- Cap custom number formats at 206, and ignore a `numFmtId` outside `numFmts`.
- Resolve built-in table styles from the catalog, not from `tableStyles`.
