---
id: "dml/preset-guides-effects"
title: "DrawingML preset geometry guide evaluation and effect math"
format: "OOXML DrawingML"
elements: ["a:gd","a:gdLst","a:avLst","a:prstGeom","a:rect","a:arcTo","a:path","a:outerShdw","a:innerShdw","a:glow","a:softEdge","a:reflection","a:effectLst","a:effectDag","a:alphaModFix","a:lum","a:duotone","a:biLevel","a:clrChange"]
facts: ["dml.guide.arithmeticOperators","dml.guide.trigAndVectorOperators","dml.guide.builtInBoxVars","dml.guide.builtInAngleVars","dml.guide.avLstOverrideAndPinning","dml.guide.inscribedTextRect","dml.guide.arcToParameterization","dml.guide.pathFillLuminanceModes","dml.effect.outerInnerShadow","dml.effect.glowAndSoftEdge","dml.effect.reflection","dml.effect.blipAlphaAndLum","dml.effect.blipDuotoneBiLevelClrChange","dml.effect.effectDagVsEffectLst","dml.guidesEffects.viewer"]
tests: ["corpus/pptx/preset-guides-and-effects.pptx", "corpus/odp/preset-guides-and-effects.odp"]
written_from: "facts only (no spec text in writer context)"
---

# Preset geometry guides and DrawingML effects

**What a viewer does with it:** apply `a:avLst` adjust overrides, run the `a:gdLst` guide calculator with built-in box and angle variables, tessellate `a:path` segments (including `a:arcTo`), then composite shape effects and blip filters.

## Guide formula operators (`a:gd/@fmla`)

Each `a:gd` guide binds a `@name` to a `ST_GeomGuideFormula` expression evaluated left-to-right against prior guides.

**Arithmetic and logic:** `*/ x y z` → `(x*y)/z`; `+- x y z` → `x+y-z`; `+/ x y z` → `(x+y)/z`; `?: x y z` → `y` when `x>0` else `z`; `abs x`; `max x y`; `min x y`; `pin x y z` clamps `y` into `[x,z]`; `val x` injects a literal.

**Trigonometry and length:** `at2 x y` → `atan2(y,x)` in `1/60000` deg; `cat2` / `sat2` scale `x` by cos/sin of that angle with `atan2(z,y)`; `cos` / `sin` / `tan` multiply `x` by the trig function of `y` (angle in `1/60000` deg); `mod x y z` → `sqrt(x²+y²+z²)`; `sqrt x`.

## Built-in variables and adjust handling

Read-only box variables anchor preset paths: `l=0`, `t=0`, `r=w`, `b=h`, plus `w`, `h`, centers `hc=w/2`, `vc=h/2`, `ss=min(w,h)`, `ls=max(w,h)`, and fractional shorthands `wd2..wd32`, `hd2..hd10`, `ssd2..ssd32`.

Angular constants use the same `1/60000` deg unit: `cd2` (180°), `cd4` (90°), `cd8` (45°), `3cd4` (270°), `3cd8` (135°), `5cd8` (225°), `7cd8` (315°).

When `a:prstGeom/a:avLst/a:gd` names match default adjust guides, those values replace defaults before `a:gdLst` runs sequentially. Preset tables clamp user adjusts with `pin(lo, adj, hi)` so out-of-range handles remain valid.

## Paths, text bounds, and arc segments

`a:rect` stores `@l`, `@t`, `@r`, `@b` as guide name references defining the inscribed text box inside `a:custGeom` or preset geometry; `a:bodyPr` inset margins shrink that rectangle further.

`a:arcTo` uses semi-axes `@wR` and `@hR`, start `@stAng` and sweep `@swAng` (clockwise from +x, `1/60000` deg). The current point pins the arc start on the ellipse; the center shifts to honor the sweep from that anchor.

`a:path/@fill` selects subpath fill treatment: `norm` (base color), `none`, `lighten` / `lightenLess` (+40% / +20% tint toward white), `darken` / `darkenLess` (−40% / −20% shade toward black)—common on multi-face presets such as `cube` and `can`.

## Shape effects (`a:outerShdw`, `a:innerShdw`, glow, reflection)

Drop and inset shadows share `@blurRad` (EMU blur), `@dist` (EMU offset), `@dir` (`1/60000` deg from +x), `@sx`/`@sy` scale (`1/100000`), `@kx`/`@ky` skew, `@algn` nine-point anchor, and `@rotWithShape`; inner shadows clip inside the shape outline.

`a:glow` expands a `@rad` EMU halo using child color/alpha outward; `a:softEdge` feathers alpha `@rad` EMU inward from the boundary.

`a:reflection` mirrors geometry with `@blurRad`, alpha ramp `@stA`/`@endA` and positions `@stPos`/`@endPos` (`1/100000`), offset `@dist`/`@dir`, `@fadeDir`, vertical `@sy` often `−100000`, and `@algn`.

## Blip filters and effect composition

Picture effects include `a:alphaModFix/@amt` (multiplicative alpha `1/100000`), `a:lum` `@bright`/`@contrast` (signed `1/100000`), and `a:grayscl` desaturation. `a:duotone` maps dark tones to one child color and highlights to another; `a:biLevel/@thresh` thresholds monochrome (`1/100000`); `a:clrChange` swaps `a:clrFrom` pixels to `a:clrTo` for keyed recolor.

`a:effectLst` stacks children in fixed XML order. `a:effectDag` expresses the same primitives as a DAG of `a:cont` group nodes and `a:blend` merge nodes.

## Viewer checklist

- Run `a:avLst` overrides, then sequential `a:gdLst` with built-ins and `pin`/`max`/`min`/trig operators.
- Resolve `a:rect` guides before `a:bodyPr` text insets.
- Place `a:arcTo` from the current point with `1/60000` deg angles.
- Apply `a:path/@fill` luminance modes on preset subpaths.
- Render flat `a:effectLst` or walk `a:effectDag`; chain blip alpha, luminance, and duotone/biLevel/clrChange on images.