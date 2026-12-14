---
id: "units/measures"
title: "Units and typed values"
format: "OOXML + ODF"
facts: ["units.half-point","units.twip","units.emu","units.eighth-point","units.percent-ooxml","units.percent-odf","units.color.hex-rgb","units.universal-measure"]
written_from: "facts only (no spec text in writer context)"
---

# Units and typed values

Viewers constantly convert stored integers and strings into layout values. These conversions must be exact and reversible where the format promises exactness.

## Half-points, eighth-points, and twips

WordprocessingML stores text font sizes as half-points (`w:rPr/w:sz`): divide by two for points. Border widths also use `w:sz`, but in eighth-points (`ST_EighthPointMeasure`), dividing by eight and clamping nonzero borders between 2 (0.25 pt) and 96 (12 pt). Margins and indents use twips (twentieths of a point, 20 twips per point).

## EMU

Drawing and graphics use English Metric Units. For layout math, remember 12 700 EMU per point and 914 400 EMU per inch (so 635 EMU per twip) when converting to pixels at a known DPI.

## Percents

OOXML percentage attributes often store thousandths of a percent (50 000 means 50 %). ODF uses a trailing `%` on lengths and resolves against the parent computed value for the same property.

## Colors

RGB colors appear as six hex digits in OOXML (`w:color/@w:val`) and as `#RRGGBB` in ODF. Treat `auto` on the OOXML side as “inherit or application default,” not as a fixed color.

## Viewer checklist

- Parse units before style resolution so percentages compose correctly.
- Keep half-point and twip paths separate; do not mix them in one field.
- Round only at the final layout boundary, not during inheritance.