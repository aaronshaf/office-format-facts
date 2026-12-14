---
id: "units/measures"
title: "Units and typed values"
format: "OOXML + ODF"
facts: ["units.half-point","units.twip","units.emu","units.eighth-point","units.percent-ooxml","units.percent-odf","units.color.hex-rgb","units.universal-measure","units.dml-angle","units.dml-fixed-percentage","units.hundredth-point","units.wml-tbl-width","units.signed-twip","units.odf-lengths","units.odf-rel-star-percent"]
written_from: "facts only (no spec text in writer context)"
---

# Units and typed values

Viewers constantly convert stored integers and strings into layout values. These conversions must be exact and reversible where the format promises exactness.

## Half-points, eighth-points, hundredth-points, and twips

WordprocessingML stores text font sizes as half-points (`w:rPr/w:sz`): divide by two for points. Border widths also use `w:sz`, but in eighth-points (`ST_EighthPointMeasure`), dividing by eight and clamping nonzero borders between 2 (0.25 pt) and 96 (12 pt). DrawingML text uses hundredth-points (`ST_TextFontSize` / `ST_TextPoint`, e.g., `a:rPr/@sz`, `a:spcPts/@val`, `a:rPr/@kern`): divide by 100 for points (127 EMU per unit, `100..400000` for font sizes).

Margins, indents, and character spacing use twips (twentieths of a point, 20 twips per point). Attributes typed as `ST_SignedTwipsMeasure` (`w:ind/@w:left`, `w:spacing/@w:val`) accept negative twips or signed `ST_UniversalMeasure` strings (`mm`, `cm`, `in`, `pt`, `pc`, `pi`).

## EMU and DrawingML angles

Drawing and graphics use English Metric Units. For layout math, remember 12 700 EMU per point and 914 400 EMU per inch (so 635 EMU per twip) when converting to pixels at a known DPI.

DrawingML rotation and gradient angles (`ST_Angle`, `ST_PositiveFixedAngle`) count 60 000ths of a degree clockwise positive from `+X` (5 400 000 = 90°, 21 600 000 = 360°; `ST_PositiveFixedAngle` stays within `[0, 21600000)`).

## Percents and table widths

OOXML percentage attributes span three distinct scales: `ST_Percentage` stores thousandths of a percent (`50000` = 50%), `ST_PositiveFixedPercentage` / `ST_FixedPercentage` in DrawingML colors and stops use 100 000ths (`100000` = 100% = `1.0`), and WordprocessingML `CT_TblWidth` (`w:tblW`, `w:tcW`) splits by `@w:type`: `dxa` (twips), `pct` (fiftieths of a percent, so `5000` = 100%), `auto` (algorithmic, ignoring `w:w`), and `nil` (explicit zero).

ODF uses a trailing `%` on lengths (`style:rel-width`, `fo:font-size`) resolved against the parent computed value or enclosing container, plus `N*` weights on `style:rel-column-width` (`N / sum(weights)` of table width) and `scale` / `scale-min` aspect keywords.

## ODF physical lengths

ODF CSS/XSL length values require unit suffixes (`in` = 72 pt, `cm` = 72/2.54 pt, `mm` = 72/25.4 pt, `pt` = 1/72 in, `pc` = 12 pt, and `px` = 0.75 pt at the 96 dpi baseline), though defensive parsers accept bare `0`.

## Colors

RGB colors appear as six hex digits in OOXML (`w:color/@w:val`) and as `#RRGGBB` in ODF. Treat `auto` on the OOXML side as “inherit or application default,” not as a fixed color.

## Viewer checklist

- Parse units before style resolution so percentages compose correctly.
- Keep half-point, hundredth-point, twip, `pct` (`5000`), and 100 000th DrawingML paths separate; never conflate their divisors.
- Round only at the final layout boundary, not during inheritance.