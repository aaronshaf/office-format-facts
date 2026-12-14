---
id: "sml/formats-formulas"
title: "SpreadsheetML number formats, shared formulas, defined names, and freeze panes"
format: "OOXML SpreadsheetML"
elements: ["numFmt","xf","alignment","patternFill","border","f","definedName","calcPr","externalLink","pane"]
facts: ["sml.numFmt.builtinIds","sml.numFmt.sections","sml.formula.shared","sml.definedNames","sml.pane.freeze","sml.xf.styleInheritance","sml.xf.alignment","sml.xf.fillAndBorder","sml.calcChain.load","sml.formula.externalLinks","sml.formula.sheetRange3D","sml.numFmt.colorLocaleConditions","sml.styles.fontsTable","sml.richText.rFont","sml.formatsFormulas.viewer"]
tests: ["corpus/xlsx/s03-number-formats.xlsx","corpus/xlsx/s04-shared-formulas-names.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML number formats, shared formulas, and panes

**What a viewer does with it:** map `cellXfs/xf/@numFmtId` to built-in or custom number format sections (with bracketed color, condition, and locale modifiers), keep cached `c/v` or shift shared formulas relative to their `@si` anchor, scope `definedName` entries by `localSheetId`, resolve external link caches and 3D slices, and clamp frozen pane split offsets.

## Number formats (`numFmtId`, sections, and modifiers)

Ids up to `163` address built-in categories (`0` general, `1`–`4` number, `9`–`10` percent, `14`–`17` and `22` date, `18`–`21` time, `49` text), while `numFmtId >= 164` resolves custom `@formatCode` patterns in `/xl/styles.xml` (`numFmts/numFmt`). Up to four semicolon-delimited sections select patterns:

- 1 section: formats all values
- 2 sections: section 0 for positive/zero, section 1 for negative
- 3 sections: section 0 positive, section 1 negative, section 2 zero
- 4 sections: section 0 positive, section 1 negative, section 2 zero, section 3 text

Bracketed modifiers inside `@formatCode` support 8 named colors (achromatic `[Black]`/`[White]`, primaries `[Red]`/`[Green]`/`[Blue]`, and CMY `[Cyan]`/`[Magenta]`/`[Yellow]`), indexed palette colors `[Color1]`..`[Color56]`, up to two sections carrying relational guards (`=`, `<>`, `<`, `<=`, `>`, `>=`) overriding default sign dispatch, and `[$symbol-locale]` currency/LCID tags (e.g. `[$-409]` for en-US). Literal escaping uses `\` for single characters, double quotes for literal runs, `*x` to repeat fill glyph `x`, and `_x` to reserve the width of glyph `x`.

## Shared formulas, `definedName`, external links, and 3D slices

When `c/f` carries `t="shared"`, anchor range `ref`, and group id `si`, follower cells carrying the same `si` omit formula text and derive their shifted expression by offsetting unanchored A1 coordinates relative to the top-left anchor while keeping `$`-prefixed coordinates fixed. `/xl/workbook.xml` `definedNames/definedName` entries bind symbolic formulas or print ranges (`@name`, optional `@hidden`), either workbook-wide or scoped to one zero-based `@localSheetId`.

`/xl/calcChain.xml` orders dependency entries (`c[@r, @i, @l, @s, @t, @a]`, reusing the preceding `sheetId` when `@i` is omitted), while `workbook/calcPr` configures `@calcMode` (`auto`, `autoNoTable`, `manual`) and `@fullCalcOnLoad` (default `false`; `true` marks cached `c/v` potentially stale on open). External `[n]Sheet!A1` references index 1-based into `workbook/externalReferences/@r:id` to `/xl/externalLinks/externalLink*.xml`, where `externalBook/sheetDataSet` caches offline results for viewers. 3D ranges (`Sheet1:Sheet3!A1:B2` or `'First Sheet:Last Sheet'!A1`) aggregate inclusively across `workbook/sheets` tab order for 18 summary functions — totals/products (`SUM`, `PRODUCT`), counts (`COUNT`, `COUNTA`), extrema/means (`MIN`, `MINA`, `MAX`, `MAXA`, `AVERAGE`, `AVERAGEA`), and dispersion (`STDEV`, `STDEVA`, `STDEVP`, `STDEVPA`, `VAR`, `VARA`, `VARP`, `VARPA`) — and are disallowed in array formulas.

## Cell styles, alignment, fills, and borders

`cellXfs/xf` records (indexed by `c/@s`) inherit groups from `cellStyleXfs[@xfId]` when `applyNumberFormat`, `applyFont`, `applyFill`, `applyBorder`, `applyAlignment`, or `applyProtection` is `0`, applying direct overrides when `1`. `styleSheet/fonts/font` entries (indexed by `xf/@fontId`) define `name`, `sz`, `b`, `i`, `u`, `strike`, `color`, `family`, `charset`, `scheme` (`major`, `minor`, `none`), `vertAlign`, `condense`, `extend`, `outline`, and `shadow`; `fontId=0` is the workbook Normal font whose maximum digit width (`0..9`) scales worksheet `col/@width` character units. Rich-text runs inside `sharedStrings.xml` (`si/r/rPr`) and inline strings (`is/r/rPr`) select their typeface with `rFont/@val` rather than `name/@val`. Child `xf/alignment` sets `horizontal` (`general`, `left`, `center`, `right`, `fill`, `justify`, `centerContinuous`, `distributed`), `vertical` (`top`, `center`, `bottom`, `justify`, `distributed`), `wrapText` (mutually overriding `shrinkToFit`), `textRotation` (`0..90` CCW, `91..180` CW via `90 - val`, `255` stacked), `indent` (multiplied by 3 space widths), and `readingOrder` (`0` context, `1` ltr, `2` rtl). Fill slot `0` is reserved for `none` and `1` for `gray125`, with `patternType='solid'` painting `fgColor` and ignoring `bgColor`; `border` supports edges (`left`, `right`, `top`, `bottom`, `diagonal`, `vertical`, `horizontal`, `start`, `end`) plus `diagonalUp`/`diagonalDown` flags across 14 `ST_BorderStyle` strokes.

## Frozen panes and viewer checklist

`sheetViews/sheetView/pane` freezes or splits panes via `@state` (`split`, `frozen`, `frozenSplit`), clamping `xSplit` and `ySplit` to non-negative grid bounds.

- Resolve built-in `numFmtId` (< 164) before checking custom `styles/numFmts/@numFmtId`, then dispatch `@formatCode` sections and bracket modifiers.
- Prefer cached `c/v` for shared formulas or shift unanchored A1 refs relative to the `@si` anchor.
- Respect `definedName/@localSheetId` scope and clamp negative pane split counts to zero.
