---
id: "odf/openformula-mathematical-functions"
title: "OpenFormula mathematical functions (ODF 1.4 §6.16)"
format: "ods"
elements: ["ABS","SIGN","SIN","COS","TAN","ASIN","ACOS","ATAN","ATAN2","COT","CSC","SEC","ACOT","ACOTH","CSCH","SECH","SINH","COSH","TANH","ASINH","ACOSH","ATANH","DEGREES","RADIANS","LN","LOG10","EXP","SQRT","SQRTPI","POWER","MOD","QUOTIENT","FACT","FACTDOUBLE","COMBIN","COMBINA","GCD","LCM","DELTA","BESSELI","BESSELJ","BESSELK","BESSELY","CONVERT","RAND","RANDBETWEEN","SUM","SUMIF","SUMIFS","SUMSQ","PRODUCT","PI","GAMMA"]
facts: ["odf.of.math.numericModel","odf.of.math.absSign","odf.of.math.coreTrig","odf.of.math.inverseTrig","odf.of.math.reciprocalTrig","odf.of.math.hyperbolic","odf.of.math.angleConversion","odf.of.math.logExp","odf.of.math.powSqrtMod","odf.of.math.combinatorics","odf.of.math.gcdLcmDelta","odf.of.math.bessel","odf.of.math.unitConvert","odf.of.math.randomVolatile","odf.of.math.aggregates","odf.of.math.piHelpers","odf.of.math.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenFormula mathematical functions

**What a viewer does with it:** evaluate §6.16 mathematical primitives—trigonometry, exponentials, combinatorics, unit conversion, volatile randomness, and core aggregates—using radians and the OpenFormula numeric error model.

## Numeric model (§6.16.1)

`odf.of.math.numericModel`: Number operands are treated as real scalars; angles are radians unless a conversion function intervenes.

## Magnitude and circular trig (§6.16.2–§6.16.10, §6.16.19, §6.16.55, §6.16.69)

`odf.of.math.absSign`: ABS returns nonnegative magnitude; SIGN returns −1, 0, or +1.

`odf.of.math.coreTrig`: SIN, COS, and TAN share a radian circular kernel.

`odf.of.math.inverseTrig`: ASIN and ACOS are bounded principal arcs; ATAN covers a single argument; ATAN2 disambiguates quadrants using both coordinates.

`odf.of.math.reciprocalTrig`: COT, CSC, SEC and their inverses extend the circular family with the usual singularity and domain rules.

## Hyperbolic and angle helpers (§6.16.4–§6.16.11, §6.16.20, §6.16.56, §6.16.68, §6.16.25, §6.16.49)

`odf.of.math.hyperbolic`: direct hyperbolic sine, cosine, tangent plus inverses with ACOSH restricted to N≥1 and ATANH to |N|<1.

`odf.of.math.angleConversion`: DEGREES and RADIANS convert between degree UI input and radian kernels.

## Logarithms, powers, combinatorics (§6.16.31–§6.16.33, §6.16.36–§6.16.38, §6.16.39–§6.16.42, §6.16.46–§6.16.48, §6.16.58–§6.16.59)

`odf.of.math.logExp`: LN and LOG10 need positive arguments; EXP raises e to a power.

`odf.of.math.powSqrtMod`: SQRT errors on negative radicands; POWER, MOD, and QUOTIENT follow distinct remainder versus truncation semantics.

`odf.of.math.combinatorics`: FACT, FACTDOUBLE, COMBIN, and COMBINA cover factorial and selection counting models.

`odf.of.math.gcdLcmDelta`: GCD and LCM operate on integers; DELTA tests equality.

## Bessel, units, randomness, aggregates (§6.16.12–§6.16.15, §6.16.18, §6.16.34, §6.16.45, §6.16.50–§6.16.51, §6.16.61–§6.16.65)

`odf.of.math.bessel`: BESSELI/J/K/Y implement cylindrical Bessel families with clause-specific domain guards.

`odf.of.math.unitConvert`: CONVERT scales between named unit strings from the OpenFormula tables.

`odf.of.math.randomVolatile`: RAND and RANDBETWEEN are volatile across full recalculations.

`odf.of.math.aggregates`: SUM family, SUMSQ, and PRODUCT follow the same numeric-skipping conventions as other variadic math aggregates.

`odf.of.math.piHelpers`: PI is constant; GAMMA extends factorials with pole errors on nonpositive integers.

## Viewer checklist

`odf.of.math.viewerChecklist`: five implementation ordering checks for faithful §6.16 evaluation.