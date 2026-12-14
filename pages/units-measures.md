---
id: "units/measures"
title: "Units and typed values"
format: "OOXML + ODF"
facts: ["units.half-point","units.twip","units.emu","units.eighth-point","units.percent-ooxml","units.percent-odf","units.color.hex-rgb","units.universal-measure","units.dml-angle","units.dml-fixed-percentage","units.hundredth-point","units.wml-tbl-width","units.signed-twip","units.odf-lengths","units.odf-rel-star-percent","units.odf-angle"]
tests: ["corpus/docx/t04-sizes.docx","corpus/odt/t04-sizes.odt"]
written_from: "facts only (no spec text in writer context)"
---

# Units and typed values

Viewers constantly convert stored integers and strings into layout values. Keep each scale distinct and exact until final pixel rounding.

## Half-points, eighth-points, hundredth-points, and twips

- **Half-points (`ST_HpsMeasure`):** WordprocessingML stores `w:sz` and `w:szCs` font sizes as unsigned integer half-points (divide by `2` for points, multiply by `10` for twips), or as a positive decimal with an `ST_UniversalMeasure` unit suffix (`mm`, `cm`, `in`, `pt`, `pc`, `pi`).
- **Eighth-points (`ST_EighthPointMeasure`):** Border widths on `w:bdr/@w:sz` store unsigned integer eighths of a point (divide by `8` for points; nonzero visible range `2..96`).
- **Hundredth-points (`ST_TextFontSize`, `ST_TextPoint`):** DrawingML text attributes (`a:rPr/@sz`, `a:defRPr/@sz`, `a:spcPts/@val`, `a:rPr/@spc`, `a:rPr/@kern`) store hundredths of a point (`val / 100` points, `127` EMU per unit; `a:rPr/@sz` bounds `100..400000`).
- **Twips (`ST_TwipsMeasure`, `ST_SignedTwipsMeasure`):** Margins, indents, and spacing use twips (`1/20` point = `1/1440` inch; `635` EMU per twip). Attributes typed as `ST_SignedTwipsMeasure` (`w:ind/@w:left`, `w:ind/@w:right`, `w:ind/@w:start`, `w:ind/@w:end`, `w:rPr/w:spacing/@w:val`) accept signed integer twips or signed `ST_UniversalMeasure` strings (`mm`, `cm`, `in`, `pt`, `pc`, `pi`, with optional leading `-` on some uses).

## EMU and angles (DrawingML & ODF)

DrawingML graphics use English Metric Units (EMU): `914400` EMU per inch, `360000` EMU per centimeter, `12700` EMU per point, and `635` EMU per twip.

- **DrawingML angles (`ST_Angle`, `ST_PositiveFixedAngle`):** `60000` units per degree clockwise positive from 3 o'clock (`+X`): `5400000` = quarter turn (`90°`), `21600000` = full turn (`360°`). `ST_PositiveFixedAngle` is bounded to `[0, 21600000)`.
- **ODF angles (`draw:angle`, `style:rotation-angle`):** Accept `deg` (`1°`), `grad` (`0.9°`, 400 per turn), or `rad` (`180 / π` degrees). Unitless numbers default to degrees in the ODF 1.2/1.3/1.4 `angle` datatype; note that legacy ODF 1.1 producers wrote unitless integer tenths of a degree on `draw:gradient/@draw:angle`.

## Percents and table widths

OOXML percentage attributes span three separate scales—never mix their divisors:

- **`ST_Percentage` (OOXML):** Transitional integers store thousandths of a percent (`100000` = 100%, `50000` = 50%); Strict lexical form writes a decimal string with trailing `'%'` (e.g., `'50%'`).
- **`ST_PositiveFixedPercentage` / `ST_FixedPercentage` (DrawingML):** Scale `100000` as `1.0` (`100%`), bounded to `[0, 100000]` for positive percentages and `[-100000, 100000]` for signed percentages (transitional form accepts integer 100 000ths or decimal with trailing `%`).
- **WordprocessingML table widths (`CT_TblWidth` on `w:tblW`, `w:tcW`):** Dispatched by `@w:type`: `dxa` (twips), `pct` (transitional fiftieths of a percent where `5000` = 100%, or strict trailing-`%` string), `auto` (algorithmic width, ignoring `w:w`), and `nil` (explicit zero).

ODF percentage lengths (`<number>%`) resolve relative to the parent computed value for the same property. On `style:rel-column-width`, `style:rel-width`, and `style:rel-height`, `N*` allocates proportional `N / sum(weights)` shares, `N%` scales relative to the enclosing box, and aspect keywords `scale` / `scale-min` preserve proportions.

## ODF physical lengths and RGB colors

ODF length datatypes (`length`, `nonNegativeLength`, `positiveLength`) require explicit unit suffixes (`in` = 72 pt / 914 400 EMU, `cm` = 72/2.54 pt / 360 000 EMU, `mm` = 72/25.4 pt / 36 000 EMU, `pt` = 1/72 in / 12 700 EMU, `pc` = 12 pt pica, `px` = 0.75 pt at 96 dpi), though defensive readers accept bare `0`.

RGB colors encode as six hex digits `RRGGBB` on `w:color/@w:val` (with optional `auto`) in OOXML and `#RRGGBB` in ODF (`fo:color`).

## Viewer checklist

- Parse units before style inheritance so ODF percentage lengths compose against computed parent values.
- Keep half-point (`/ 2`), eighth-point (`/ 8`), hundredth-point (`/ 100`), twip (`/ 20`), table `pct` (`5000`), and DrawingML `100000`th parsers strictly separated.
- Support `deg`, `grad`, `rad`, and unitless degrees for ODF angles while keeping legacy ODF 1.1 `draw:gradient/@draw:angle` tenth-degree quirks isolated.
- Round only at the final layout boundary, not during inheritance.
