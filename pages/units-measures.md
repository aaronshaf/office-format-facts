---
id: "units/measures"
title: "Units and typed values"
format: "OOXML + ODF"
facts: ["units.half-point","units.twip","units.emu","units.percent-ooxml","units.percent-odf","units.color.hex-rgb","units.universal-measure"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Units and typed values

Viewers constantly convert stored integers and strings into layout values. These conversions must be exact and reversible where the format promises exactness.

## Half-points and twips

WordprocessingML often stores font sizes as half-points: divide the stored integer by two to get points. Margins and indents frequently use twips (twentieths of a point). Twenty twips equal one point.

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