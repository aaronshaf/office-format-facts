---
id: "sml/oi29500-formula-syntax"
title: "SpreadsheetML formula syntax: MS-OI29500 notes for Excel behaviour (Part 1 §18.17)"
format: "Office Open XML SpreadsheetML (formula evaluation and representation)"
elements: ["f","definedName","definedNames","externalReference","cfRule","dataValidation"]
facts: ["sml.oi29500FormulaSyntax.restrictedFormulaContexts","sml.oi29500FormulaSyntax.structuredTableRefs","sml.oi29500FormulaSyntax.arrayVsScalarRangeSemantics","sml.oi29500FormulaSyntax.arithmeticNumericModel","sml.oi29500FormulaSyntax.logicalZeroTest","sml.oi29500FormulaSyntax.gettingDataLiteral","sml.oi29500FormulaSyntax.externalWorkbookIndex","sml.oi29500FormulaSyntax.threeDRefsInArrays","sml.oi29500FormulaSyntax.r1c1RelativeOffsetDirection","sml.oi29500FormulaSyntax.functionsAlwaysYield","sml.oi29500FormulaSyntax.nameDisambiguationPrefix","sml.oi29500FormulaSyntax.textExpressionLengthCap","sml.oi29500FormulaSyntax.significandExponentBounds","sml.oi29500FormulaSyntax.floatRangeAndUnderflow","sml.oi29500FormulaSyntax.arrayFormulaRefAttribute","sml.oi29500FormulaSyntax.workbookDefinedNamesLocation","sml.oi29500FormulaSyntax.moveIgnoresAbsRelSemantics"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML formula syntax

**What a viewer does with it:** evaluate and store worksheet formulas the way Excel does. Apply the right restriction set per formula context, honor array versus scalar range rules, keep doubles inside Excel's numeric envelope, and read names and spill anchors from the workbook-level packaging Excel uses.

## Formula contexts and references

Excel layers extra rules on structure references, conditional-formatting formulas, data-validation formulas, defined names, pivot formulas, chart formulas, R1C1 formulas, external names, and OLE link formulas. Structured table references are allowed in ordinary cell formulas. Nonzero bracketed workbook indices select external links; three-dimensional references are permitted in multi-cell and array formulas as in single-cell use. R1C1 bracket offsets move columns with horizontal sign and rows with vertical sign. Cut-and-paste does not follow absolute versus relative markers the way the base standard describes.

## Evaluation semantics

Array-entered formulas expand range arguments fully and spill results, padding with #N/A when the spill rectangle is larger than the returned array. Scalar formulas implicit-intersect range inputs unless a callee accepts a range, keep only the first element of an array result, and return #VALUE! when intersection fails. Only numeric zero is logically false; other nonzero numbers are true. Functions always return a value. Text expression results above 32767 characters become #VALUE!.

## Numeric model

Arithmetic uses IEC 60559 binary64 without denormals. Internal significand magnitudes sit between 2^52 and 2^53; exponents run from -1074 through 971. Excel's maximum and minimum magnitudes are 2^1024 - 2^971 and its negative twin, with smallest positive 2^-1022; tinier positives read as zero. #GETTING_DATA is both a storable constant and a live error for async functions.

## Names, arrays, and packaging

External duplicate names are prefixed by relationship index and exclamation; index zero means this workbook. Names that begin with backslash plus a name character are invalid. Array masters record their anchor on f/@ref, not r. Defined names belong in the workbook part definedNames collection, not worksheet parts.

## Viewer checklist

- Pick the Office restriction profile for structure, validation, CF, pivot, chart, R1C1, external, and OLE formulas.
- Branch on array-entered versus scalar formulas before implicit intersection.
- Keep doubles inside Excel significand, exponent, and range limits; flush subnormal inputs to zero.
- Accept #GETTING_DATA in formulas and error handling.
- Load workbook definedNames from the workbook part; honor ref on array formulas and external name prefixes.