---
id: "dml/oi29500-fills-effects"
title: "DrawingML fills, effects, line joins, and dash stops: MS-OI29500 notes (Part 1 §20.1.8)"
format: "Office Open XML DrawingML fills, effects, line joins, and dash stops"
elements: ["alphaInv","alphaMod","alphaModFix","blipFill","blur","clrChange","cont","ds","duotone","effect","effectDag","fillToRect","gradFill","grpFill","hsl","innerShdw","lum","miter","outerShdw","reflection","round","softEdge","srcRect","tileRect"]
facts: ["dml.oi29500FillsEffects.alphaInvColorOverride","dml.oi29500FillsEffects.alphaModUsesReferencedEffect","dml.oi29500FillsEffects.alphaModFixWrapsModulo100","dml.oi29500FillsEffects.blipFillAnyObject","dml.oi29500FillsEffects.blurBlipFillClampedToBounds","dml.oi29500FillsEffects.blurRadiusUnits","dml.oi29500FillsEffects.clrChangeAlphaMatchingAndReplacement","dml.oi29500FillsEffects.contUniqueNameInTopLevel","dml.oi29500FillsEffects.dsPositiveDashAndSpace","dml.oi29500FillsEffects.duotoneLuminanceInterpolation","dml.oi29500FillsEffects.effectRefTargetRequirement","dml.oi29500FillsEffects.effectDagSiblingConflict","dml.oi29500FillsEffects.fillToRectInscribedInShapeBounds","dml.oi29500FillsEffects.gradFillFlipAlwaysXy","dml.oi29500FillsEffects.gradFillArrowheadBoundsGrowth","dml.oi29500FillsEffects.grpFillInTextIsNoFill","dml.oi29500FillsEffects.hslRelativeModulation","dml.oi29500FillsEffects.innerShdwDirClockwiseFromLeft","dml.oi29500FillsEffects.lumBrightnessAndContrastDirection","dml.oi29500FillsEffects.miterLimitCornerDistance","dml.oi29500FillsEffects.outerShdwScaleRequiresGrpSpPr","dml.oi29500FillsEffects.reflectionAttributesAndSwappedDirs","dml.oi29500FillsEffects.roundForcedMiterPresetShapes","dml.oi29500FillsEffects.softEdgeInsetPerimeterBlur","dml.oi29500FillsEffects.srcRectNegativeOutsetUntiledOnly","dml.oi29500FillsEffects.tileRectIgnoredInGroupFill"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# DrawingML fills, effects, line joins, and dash stops

**What a viewer does with it:** apply DrawingML fills, image crops, effect graphs, shadows, reflections, line joins, and custom dash patterns with Office's exact coordinate frames, unit rules, and overrides.

## Fills, gradients, and image rects

`blipFill` specifies an image fill for any fillable object, not only picture nodes. Inside `srcRect`, negative percentage offsets act as outsets solely when the image fill is untiled.

`grpFill` behaves identically to `noFill` whenever it appears inside text run properties (`defRPr`, `endParaRPr`, or `rPr`).

For gradients (`gradFill`), Office ignores `flip` and always mirrors tiles along both axes (`xy`). When `fillToRect` defines a path gradient center, its rectangle is positioned relative to the shape's bounding box rather than the tile rectangle, and the center shade covers only the path inscribed inside that rectangle. `tileRect` is ignored whenever a gradient acts as a group fill.

When a gradient-filled connector or stroked shape carries arrowheads, Office enlarges the gradient's effective bounds around each arrowed endpoint by a circle whose radius is half the stroke width multiplied by a per-head `radiusScale`:

- `none`: constant scale `1.0` for all cap sizes.
- `triangle`: `1.8` times the hypotenuse of half `capWidth` and `capHeight`.
- `stealth`: `1.8` times the hypotenuse of full `capWidth` and `capHeight`.
- `diamond`: twice the larger of `capWidth` and `capHeight`.
- `oval`: the larger of `capWidth` and `capHeight`.
- `arrow`: hypotenuse of half `capWidth` and `(capHeight + capInset)`, plus `4.6 * capInset`, where `capInset` varies across the `small`, `medium`, and `large` width-by-height table.

## Alpha, color, and blur effects

- `alphaInv`: if an optional color child is present, Office overwrites all color channels across the effect with that constant color while inverting alpha; if omitted, only alpha is inverted and RGB channels stay unchanged.
- `alphaMod`: multiplies target alpha by the alpha output of another referenced effect instead of a constant percent.
- `alphaModFix`: wraps percentage values modulo `100` rather than clamping values outside `0%..100%`.
- `blur`: when applied to a `blip` inside `blipFill`, fill clipping prevents the blur from growing beyond object bounds regardless of `grow`, and `rad` is measured in destination pixels; in other effect contexts, `rad` uses device-independent units.
- `clrChange`: when `useA` is true, alpha participates in matching `clrFrom` and matched pixels adopt `clrTo`'s alpha; when false, alpha values are untouched.
- `duotone`: blends between the two target colors linearly by each pixel's luminance.
- `hsl`: adjusts and modulates `hue`, `sat`, and `lum` by the supplied amounts and percentages.
- `lum`: positive brightness shifts colors linearly toward white and negative brightness toward black; positive contrast spreads color values apart while negative contrast pulls them closer together.

## Effect graphs, shadows, reflections, and soft edges

`cont` accepts an optional `name` that must be unique within its enclosing top-level effect container so `effect/@ref` can address it. `effect/@ref` must resolve either to a named container in scope or to one of the four built-in special references. Placing `effectDag` under `spPr` alongside `effectLst` or fill siblings (`blipFill`, `gradFill`, `grpFill`, `noFill`, `pattFill`, `solidFill`) yields unspecified results.

`innerShdw/@dir` measures angles clockwise starting from the left (`9` o'clock). For `outerShdw`, scaling attributes `sx` and `sy` other than `100%` render only when the enclosing `effectLst` sits under `grpSpPr`; inside `spPr`, any `sx` or `sy` other than `100%` suppresses the shadow.

On `reflection`, `algn` and `dist` configure the reflection itself rather than a shadow, and the direction attributes are swapped relative to the base standard: `dir` sets the reflection offset direction, whereas `fadeDir` sets the alpha ramp direction relative to the shape.

`softEdge/@rad` defines an inward inset distance from the shape outline; blurring affects only the perimeter ring between the outer edge and that inset, leaving the interior fill crisp.

## Line joins and dash stops

Both dash length (`d`) and space length (`sp`) percentages on `ds` must be strictly greater than zero.

`miter/@lim` caps miter extension as the maximum allowed span between the inner and outer corner vertices, given as a percentage of stroke width.

Even when `round` line join is requested, Office forces mitered joins on 31 preset shapes:

- Geometric and ribbon shapes: `cube`, `ellipseRibbon`, `ellipseRibbon2`, `moon`, `plus`.
- Directional arrows: `bentUpArrow`, `downArrow`, `leftUpArrow`, `notchedRightArrow`, `rightArrow`, `stripedRightArrow`, `upArrow`, `upDownArrow`.
- Callouts: `chevron`, `leftArrowCallout`, `leftRightArrowCallout`, `quadArrowCallout`, `upDownArrowCallout`.
- Stars: `star4`, `star5`, `star8`, `star10`, `star12`, `star16`, `star24`, `star32`.
- Math operators: `mathEqual`, `mathMinus`, `mathMultiply`, `mathNotEqual`, `mathPlus`.

## Viewer checklist

- Wrap `alphaModFix` modulo `100`, invert RGB only when `alphaInv` has a color child, and gate `clrChange` alpha handling on `useA`.
- Clip `blipFill` blurs to the fill boundary and measure their `rad` in destination pixels.
- Reject non-positive `ds` dash or space stops, and avoid pairing `effectDag` with fill siblings or `effectLst` under `spPr`.
- Anchor `fillToRect` to the shape bounding box, force `gradFill/@flip` to `xy`, expand gradient bounds for arrowheads, and ignore `tileRect` in group fills.
- Treat `grpFill` in text run properties as `noFill`.
- Measure `innerShdw/@dir` clockwise from left, drop `outerShdw` under `spPr` if `sx`/`sy` is not `100%`, and swap `reflection` `dir`/`fadeDir`.
- Force mitered joins for the 31 listed preset shapes even when `round` is set.
