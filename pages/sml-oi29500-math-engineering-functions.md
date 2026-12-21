---
id: "sml/oi29500-math-engineering-functions"
title: "SpreadsheetML math and engineering functions: MS-OI29500 notes for Excel behaviour (Part 1 §18.17.7)"
format: "Office Open XML SpreadsheetML (predefined worksheet functions)"
elements: ["f"]
facts: ["sml.oi29500MathEngineering.inverseTrigRadians","sml.oi29500MathEngineering.asinhHyperbolicSine","sml.oi29500MathEngineering.atan2QuadrantAngle","sml.oi29500MathEngineering.ceilingFloorRounding","sml.oi29500MathEngineering.logPowerEdgeCases","sml.oi29500MathEngineering.aggregateSumProductFamily","sml.oi29500MathEngineering.roundRomanTruncSeries","sml.oi29500MathEngineering.minverseMultinomial","sml.oi29500MathEngineering.besselFunctions","sml.oi29500MathEngineering.radixConversions","sml.oi29500MathEngineering.complexConvert","sml.oi29500MathEngineering.erfComplexEngineering"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Math, matrix, and engineering functions

**What a viewer does with it:** evaluate trigonometric, rounding, aggregate, radix, unit-conversion, Bessel, error-function, and complex-valued builtins the way Excel does when the base SpreadsheetML definitions are ambiguous or differ.

## Trigonometry and hyperbolics

Inverse sine, cosine, and tangent plus SIN and TAN use radians. ASINH implements inverse hyperbolic sine. ATAN2 returns a two-argument angle in radians from the positive x-axis to (x, y), including quadrant-specific pi adjustments and signed half-pi on the y-axis.

## Rounding, powers, and aggregates

CEILING returns #NUM! when value and significance signs disagree; FLOOR steps toward zero. LOG with base 1 is #DIV/0!; 0^0 in POWER is #NUM!. SUM adds numbers, PRODUCT multiplies, SUMSQ sums squares. SUMIFS requires parallel range geometry and treats non-numeric sum cells as zero. SUMPRODUCT mismatched shapes yield #VALUE!. ROUND uses ordinary rounding; ROMAN on zero is blank; TRUNC requires a numeric x; SERIESSUM coefficients may be array or reference.

## Linear algebra and combinatorics

MINVERSE keeps at least 15-digit accuracy; MULTINOMIAL spans a variadic argument list.

## Bessel, radix, units, and complex

Bessel I/J/K/Y map arguments consistently; K uses pi/2 in its definition. BIN2DEC yields a number; DEC2* truncates decimals; OCT2BIN keeps width for negatives; OCT2DEC reads text octal. COMPLEX drops a zero real part; CONVERT recognizes Office-specific unit tokens and US customary measures. ERF and ERFC bind bounds as documented; complex unary functions share ATAN2-based angles, j or i literals, #NUM! guards on division or logs by zero, IMSIN’s plus sign on the hyperbolic term, and IMPOWER’s n exponent rules.

## Viewer checklist

- Keep radian measure and ATAN2 quadrant logic aligned with Excel.
- Apply CEILING sign checks, LOG/POWER singularities, and SUMIFS/SUMPRODUCT geometry.
- Honor radix truncation, CONVERT aliases, and complex error paths above.