---
id: "omml/oi29500-math-objects"
title: "Office Math structural objects: MS-OI29500 notes for Word behaviour"
format: "Office Open XML Office Math (OMML)"
elements: ["m:acc","m:aln","m:bar","m:barPr","m:borderBox","m:box","m:brk","m:baseJc","m:cGp","m:cGpRule","m:count","m:cSp","m:ctrlPr","m:d","m:degHide","m:e","m:eqArr","m:f","m:fName","m:func","m:grow","m:groupChr","m:lim","m:limLow","m:limUpp","m:m","m:maxDist","m:mc","m:mcs","m:mr","m:nary","m:naryLim","m:noBreak","m:num","m:den","m:objDist","m:opEmu","m:phant","m:pos","m:rad","m:rSp","m:rSpRule","m:shp","m:sPre","m:sSub","m:sSubSup","m:sSup","m:sub","m:sup","m:subHide","m:supHide","m:transp","ST_Shp","ST_TopBot","ST_UnSignedInteger"]
facts: ["omml.oi29500Objects.hyperlinkSmartTagInMath","omml.oi29500Objects.alnOperatorEmuScope","omml.oi29500Objects.barAndGroupChrPosition","omml.oi29500Objects.baseJcMatrixAndArray","omml.oi29500Objects.brkManualLineBreaks","omml.oi29500Objects.matrixColumnRowCaps","omml.oi29500Objects.matrixAndArraySpacing","omml.oi29500Objects.ctrlPrControlCharacterProps","omml.oi29500Objects.delimiterArgumentLimits","omml.oi29500Objects.degHideRadicalDegree","omml.oi29500Objects.eqArrDistribution","omml.oi29500Objects.growOperatorStretch","omml.oi29500Objects.limLowerUpperRole","omml.oi29500Objects.naryLimitPlacementAndHide","omml.oi29500Objects.boxNoBreakAndEmu","omml.oi29500Objects.sSupSuperscriptSemantics","omml.oi29500Objects.phantomTransparencyLayout","omml.oi29500Objects.delimiterShapeWhenNoGrow"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Office Math structural objects

**What a viewer does with it:** lay out matrices, delimiters, scripts, and phantom boxes using Word caps, defaults, and spacing units rather than the nominal schema alone.

## Containers, alignment, and breaks

Hyperlink and smartTag wrappers may appear inside many math functions even when inline math alone does not list them. `aln` applies to `opEmu` boxes and to math runs, not to ordinary boxes. `brk` needs a leading operator on the run, clamps `alnAt` below the next manual-break operator index, and anchors `alignAt` to the first equation line.

`baseJc` affects equation arrays as well as matrices and aligns the matrix block on the surrounding baseline.

## Bars, boxes, and phantoms

Missing `barPr` defaults the bar to bottom; `pos` drives bar or group-character placement with a bottom default on bars. `ST_TopBot` tokens take parent-specific meaning.

`noBreak` defaults on; `opEmu` boxes never break and space as binary operators. Phantom `transp` off keeps child layout while skipping extra padding, but only for eligible inner functions.

## Matrices and equation arrays

Column `count` defaults to 1 and `val` is 1–64; `cSp` caps at 31680 twips; at most 64 columns and 256 rows; each `mc` may cover adjacent columns. `eqArr` allows 64 `e` rows. `maxDist` expands only when alignment points exist; `objDist` needs `maxObj` on.

`cGp`, `cGpRule`, `rSp`, and `rSpRule` share twips or half-em or half-line gap modes with `rSpRule` default 0; spacing vals use unsigned 16-bit widths.

## Delimiters, n-ary operators, and scripts

Delimiter `e` children cap at 1651564; `grow` applies per object to n-ary and delimiter parents; `shp` is skipped when `grow` is off and `match` tracks argument height.

`naryLim` fills in limit placement when `limLoc` is omitted; `sub` and `sup` roles follow their parent script or n-ary container; hide flags relocate non-empty limits. `sSup` is superscript placement. `degHide` does not remove a populated degree. `lim` may be upper or lower depending on its parent.

`ctrlPr` stores the first control character’s properties on the object and the rest on arguments.

## Viewer checklist

- Keep hyperlink and smartTag wrappers inside math functions when matching Word.
- Default bars to bottom without `barPr`; honor `aln` on runs and `opEmu` boxes only.
- Enforce matrix and eqArr size caps, spacing units, and delimiter argument limits.
- Apply `grow` per object; ignore `shp` when grow is off; treat n-ary limit hide flags as layout movers.
- Use baseline matrix alignment and eqArr break rules tied to operator indices and the first line.