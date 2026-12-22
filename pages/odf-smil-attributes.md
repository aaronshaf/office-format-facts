---
id: "odf/smil-attributes"
title: "ODF SMIL animation attributes (ODF 1.4 Part 3 §19.436–§19.464)"
format: "ODF 1.4 Schema"
elements: ["anim:animate","anim:animateColor","anim:animateMotion","anim:animateTransform","anim:set","anim:transitionFilter","anim:par","anim:seq","anim:iterate","anim:audio","anim:command"]
facts: ["odf.smilAttributes.hostMap","odf.smilAttributes.targetAndAttributeName","odf.smilAttributes.timingBoundariesAndDuration","odf.smilAttributes.repetitionAndRestart","odf.smilAttributes.fillPersistenceAndAutoReverse","odf.smilAttributes.accelerationAndDeceleration","odf.smilAttributes.valueInterpolationAndKeyframes","odf.smilAttributes.compositionAccumulateAndAdditive","odf.smilAttributes.transitionFilterAttributes","odf.smilAttributes.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF SMIL animation attributes (smil:accelerate–smil:values)

**What a viewer does with it:** drive SMIL 2.0 animation timing, target property interpolation, container synchronization, and transition filters across `anim:*` elements. Host eligibility matters: `anim:command` only accepts timing boundaries and targets, while transition parameters belong exclusively to `anim:transitionFilter`.

## Concepts

Part 3 §19.436–§19.464 binds a subset of SMIL 2.0 attributes into ODF animation elements. Each attribute specifies which of the 11 `anim:*` elements may carry it, its ODF datatype or enumeration, and any ODF-specific defaults or overrides.

## Host routing

- **All 11 `anim:*` elements** — `smil:begin`, `smil:end`.
- **10 non-command elements** — `smil:dur`, `fill`, `fillDefault`, `repeatCount`, `repeatDur`, `restart`, `restartDefault`.
- **9 visual/container elements (omitting `anim:audio` and `anim:command`)** — `smil:accelerate`, `autoReverse`, `decelerate`.
- **Containers (`anim:iterate`, `anim:par`, `anim:seq`)** — `smil:endsync`.
- **Target & property binding** — `smil:targetElement` on the 8 non-audio/non-par/non-seq elements; `smil:attributeName` on `animate`, `animateColor`, `animateMotion`, `animateTransform`, and `set`.
- **Value & keyframe interpolation** — `from`/`by`/`values` on 5 elements (`animate`, `animateColor`, `animateMotion`, `animateTransform`, `transitionFilter`); `to`/`accumulate`/`additive` on those 5 plus `set`; `calcMode` on `animate`, `animateColor`, `animateMotion`, `transitionFilter`; `keySplines`/`keyTimes` on `animate`, `animateColor`, `animateMotion`.
- **`anim:transitionFilter` only** — `smil:direction`, `fadeColor`, `mode`, `subtype`, `type`.

## Target elements and animated properties

`smil:targetElement` (`IDREF`) binds to shapes by `xml:id` or `draw:id` and to paragraphs by `xml:id` or `text:id`. When `anim:iterate` sets `anim:sub-item` to `whole`, both shape background and text iterate; when set to `text`, only shape text iterates.

`smil:attributeName` defines 20 target property tokens:

| Category | Tokens |
| --- | --- |
| Text | `charColor`, `charFontName`, `charHeight`, `charPosture`, `charUnderline`, `charWeight` |
| Paint & visibility | `color` (RGB/HSL; fill, line, and text), `fillColor`, `fillStyle`, `lineColor`, `lineStyle`, `opacity`, `visibility` |
| Geometry & transform | `x`, `y`, `width`, `height` (0..1 screen space), `rotate` (shape and text), `skewX`, `skewY` |

## Timing, repetition, fill, and time modulation

`smil:begin`, `smil:dur`, and `smil:end` carry SMIL timing strings, while container `smil:endsync` takes `first`, `last`, `all`, `media`, or an `IDREF`.

| Attribute | Values / range | Default |
| --- | --- | --- |
| `smil:accelerate` | decimal in `[0, 1]` | `0` |
| `smil:decelerate` | decimal in `[0, 1]` | `0` |
| `smil:autoReverse` | `boolean` | `false` |
| `smil:repeatCount` | non-negative `decimal` or `indefinite` | — |
| `smil:repeatDur` | `indefinite` or clock-value string | — |
| `smil:restart` | `never`, `always`, `whenNotActive`, `default` | `default` |
| `smil:restartDefault` | `never`, `always`, `whenNotActive`, `inherit` | `inherit` |
| `smil:fill` | `remove`, `freeze`, `hold`, `auto`, `default`, `transition` | — |
| `smil:fillDefault` | `remove`, `freeze`, `hold`, `transition`, `auto`, `inherit` | — |

## Value interpolation and composition

`smil:from`, `smil:to`, `smil:by`, and `smil:values` supply endpoint or keyframe values. `smil:calcMode` accepts `discrete`, `linear`, `paced`, or `spline`; its default depends on the host (`discrete` on `anim:animate` and `anim:animateColor`, versus `paced` on `anim:animateMotion`). `smil:keyTimes` and `smil:keySplines` refine timing and Bezier pacing on `anim:animate`, `anim:animateColor`, and `anim:animateMotion`.

`smil:accumulate` (`none`, `sum`) controls cross-repeat accumulation, and `smil:additive` (`replace`, `sum`) controls layering over underlying property values.

## Transition filters

On `anim:transitionFilter`, `smil:type` and `smil:subtype` select SMIL 2.0 §12.8 transition families and variants, `smil:mode` defaults to `in` (`in` or `out`), `smil:direction` defaults to `forward` (`forward` or `reverse`), and `smil:fadeColor` defaults to `#000000`. Whenever `smil:type` is present, consumers should ignore `presentation:transition-type` and `presentation:transition-style`.

## Viewer checklist

- Resolve `smil:targetElement` via `xml:id`, `draw:id`, or `text:id`, and treat `x`/`y`/`width`/`height` as `0..1` screen fractions.
- Evaluate `begin`, `dur`, `end`, `endsync`, `restartDefault`, and `fillDefault` along the `anim:*` tree.
- Clamp `accelerate` and `decelerate` to `[0, 1]` and reverse simple durations when `autoReverse` is `true`.
- Apply host-specific `calcMode` defaults (`discrete` vs `paced`) before sampling `keyTimes` and `keySplines`.
- Prefer `smil:type` on `anim:transitionFilter` over legacy `presentation:transition-type` and `presentation:transition-style`.
