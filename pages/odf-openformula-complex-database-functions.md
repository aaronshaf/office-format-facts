---
id: "odf/openformula-complex-database-functions"
title: "OpenFormula complex number and database functions (ODF 1.4 §6.8, §6.9)"
format: "ods"
elements: ["COMPLEX","IMREAL","IMAGINARY","IMCONJUGATE","IMABS","IMARGUMENT","IMSUM","IMSUB","IMPRODUCT","IMDIV","IMPOWER","IMSQRT","IMEXP","IMLN","IMLOG10","IMLOG2","IMSIN","IMCOS","IMTAN","IMCOT","IMSEC","IMCSC","IMSINH","IMCOSH","IMSECH","IMCSCH","DAVERAGE","DSUM","DPRODUCT","DCOUNT","DCOUNTA","DGET","DMAX","DMIN","DSTDEV","DSTDEVP","DVAR","DVARP"]
facts: ["odf.of.complex.constructionSuffix","odf.of.complex.realImagConjugate","odf.of.complex.magnitudeArgument","odf.of.complex.arithmetic","odf.of.complex.powerRoot","odf.of.complex.expLog","odf.of.complex.trigPrimary","odf.of.complex.trigReciprocal","odf.of.complex.hyperbolicPrimary","odf.of.complex.hyperbolicReciprocal","odf.of.db.matchingModel","odf.of.db.aggregates","odf.of.db.counts","odf.of.db.dget","odf.of.db.extremes","odf.of.db.deviationVariance","odf.of.complexDb.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenFormula complex number and database functions

**What a viewer does with it:** evaluate §6.8 complex-number functions and §6.9 database functions so complex text, polar and trigonometric results, and criteria-filtered aggregates in ODS formulas match OpenFormula semantics, including the suffix rule, the zero-argument and divide-by-zero cases, and the single-record rule for DGET.

## Complex numbers: construction and parts (§6.8.1, §6.8.2, §6.8.4, §6.8.6, §6.8.19)

`odf.of.complex.constructionSuffix`: `COMPLEX` builds a value from real and imaginary coefficients. The optional suffix must be a lowercase `i` or `j`; uppercase forms are rejected.

`odf.of.complex.realImagConjugate`: `IMREAL` and `IMAGINARY` return the two coefficients as numbers, and `IMCONJUGATE` returns the complex value with the imaginary sign flipped.

## Magnitude and argument (§6.8.3, §6.8.5)

`odf.of.complex.magnitudeArgument`: `IMABS` returns the modulus and `IMARGUMENT` returns the angle in radians on the range from minus π, exclusive, up to π. The argument of zero is implementation-defined and may be 0 or an error.

## Arithmetic (§6.8.12, §6.8.18, §6.8.25, §6.8.26)

`odf.of.complex.arithmetic`: `IMSUM` and `IMPRODUCT` take any number of arguments, and `IMSUM` skips text that cannot convert to complex. `IMSUB` subtracts its second argument from its first. `IMDIV` returns an error on division by zero. Zero arguments to `IMSUM` may give an error or 0.

## Powers and roots (§6.8.17, §6.8.24)

`odf.of.complex.powerRoot`: `IMPOWER` is defined through the complex exponential and logarithm, so `X` must be nonzero, and `IMSQRT` maps zero to zero and uses the half-argument form otherwise.

## Exponential and logarithm (§6.8.13 through §6.8.16)

`odf.of.complex.expLog`: `IMEXP` is the complex exponential. `IMLN` is the complex natural logarithm, and `IMLOG10` and `IMLOG2` are change-of-base quotients of `IMLN`. All three need a nonzero argument.

## Trigonometric functions (§6.8.7, §6.8.9, §6.8.10, §6.8.20, §6.8.22, §6.8.27)

`odf.of.complex.trigPrimary`: `IMSIN`, `IMCOS`, and `IMTAN` give the circular functions of a complex argument. `IMTAN` is the quotient of sine and cosine, computed from one evaluated argument.

`odf.of.complex.trigReciprocal`: `IMCOT`, `IMCSC`, and `IMSEC` are `IMDIV` expressions over the primary functions, so they share the divide-by-zero error path.

## Hyperbolic functions (§6.8.8, §6.8.11, §6.8.21, §6.8.23)

`odf.of.complex.hyperbolicPrimary`: `IMSINH` and `IMCOSH` give the hyperbolic sine and cosine, each with its own real and imaginary component formulas.

`odf.of.complex.hyperbolicReciprocal`: `IMCSCH` and `IMSECH` are `IMDIV` expressions over the hyperbolic primaries.

## Database functions: shared matching (§6.9.1)

`odf.of.db.matchingModel`: every database function takes a database range, a field selector, and a criteria range. Only records matching the criteria reach the aggregate, and results can change with the host regex, wildcard, and whole-cell switches.

## Database aggregates (§6.9.2, §6.9.8, §6.9.11)

`odf.of.db.aggregates`: `DAVERAGE`, `DSUM`, and `DPRODUCT` apply the ordinary average, sum, and product to the matching records of one field.

## Database counts (§6.9.3, §6.9.4)

`odf.of.db.counts`: `DCOUNT` counts matching records with numeric field values and `DCOUNTA` counts matching records with any value. Both make the field argument optional, and omitting it counts every matching record.

## Single-record lookup (§6.9.5)

`odf.of.db.dget`: `DGET` returns the field value only when exactly one record matches. Zero matches and multiple matches both return an error.

## Database extremes (§6.9.6, §6.9.7)

`odf.of.db.extremes`: `DMAX` and `DMIN` apply `MAX` and `MIN` to the matching records only.

## Database deviation and variance (§6.9.9, §6.9.10, §6.9.12, §6.9.13)

`odf.of.db.deviationVariance`: `DSTDEV` and `DVAR` are the sample forms, and `DSTDEVP` and `DVARP` are the population forms, each matching its plain statistical counterpart on the filtered set.

## Viewer checklist

`odf.of.complexDb.viewerChecklist` (inferred): validate the suffix rule; define the `IMARGUMENT(0)` behaviour; route reciprocal functions through one divide-by-zero path; build the logarithms and powers on `IMLN`; apply one criteria matcher with the host switches read first; and return the error token from `DGET` when the match is not unique.
