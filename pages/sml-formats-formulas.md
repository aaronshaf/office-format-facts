---
id: "sml/formats-formulas"
title: "SpreadsheetML number formats, shared formulas, defined names, and freeze panes"
format: "OOXML SpreadsheetML"
elements: ["numFmt","xf","alignment","patternFill","border","f","definedName","calcPr","externalLink","pane"]
facts: ["sml.numFmt.builtinIds","sml.numFmt.sections","sml.formula.shared","sml.definedNames","sml.pane.freeze","sml.xf.styleInheritance","sml.xf.alignment","sml.xf.fillAndBorder","sml.calcChain.load","sml.formula.externalLinks","sml.formula.sheetRange3D","sml.formatsFormulas.viewer"]
tests: ["corpus/xlsx/s03-number-formats.xlsx","corpus/xlsx/s04-shared-formulas-names.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML number formats, shared formulas, and panes

**What a viewer does with it:** map `cellXfs/xf/@numFmtId` to built-in or custom number format sections, keep cached `c/v` or shift shared formulas relative to their `@si` anchor, scope `definedName` entries by `localSheetId`, and clamp frozen pane split offsets.

## Number formats (`numFmtId` and sections)

Ids below `164` address built-in categories (`0` General, `1`–`4` fixed numbers, `9`–`10` percentages, `14`–`22` dates/times, `49` text), while `numFmtId >= 164` resolves custom patterns in `/xl/styles.xml` (`numFmts/numFmt`). Up to four semicolon-delimited sections select display patterns for positive, negative, zero, and text values.

## Shared formulas and `definedName`

When `c/f` carries `t="shared"`, `ref`, and `si`, follower cells carrying the same `si` omit formula text and derive their shifted reference by offsetting unanchored A1 coordinates relative to the top-left anchor while keeping `$`-prefixed coordinates fixed. `<definedNames>/<definedName>` entries inside `/xl/workbook.xml` bind names either workbook-wide or to one zero-based `localSheetId`.

## Cell styles, alignment, fills, and borders

`cellXfs/xf` records (referenced by `c/@s`) inherit groups from `cellStyleXfs[@xfId]` when `apply*` flags are `0`, applying direct overrides when `1`. Child `alignment` governs `horizontal`/`vertical` placement, `wrapText` vs `shrinkToFit`, `indent`, `readingOrder`, and `textRotation` (`0..90` CCW, `91..180` CW via `90 - val`, `255` stacked). Fill slot `0` is `none`, `1` is `gray125`, and `solid` fills paint `fgColor`; `border` supports four edges plus `diagonal` controlled by `diagonalUp`/`diagonalDown`.

## Calculation chain, external links, and 3D slices

`/xl/calcChain.xml` orders formula dependencies while `calcPr/@fullCalcOnLoad` signals stale cached `c/v` values on load. External references `[n]Sheet!A1` resolve via `workbook/externalReferences` to `/xl/externalLinks/externalLink*.xml` where `sheetDataSet` caches offline external values, and 3D ranges (`Sheet1:Sheet3!A1`) slice inclusively across `workbook/sheets` tab order.

## Frozen panes and viewer checklist

`sheetViews/sheetView/pane` freezes rows/columns when `state="frozen"` or `"frozenSplit"`, clamping `xSplit`/`ySplit` to non-negative grid bounds.

- Resolve built-in `numFmtId` (< 164) before custom patterns.
- Display cached `c/v` or shift `@si` shared formulas cleanly.
- Respect `definedName/@localSheetId` scoping.
