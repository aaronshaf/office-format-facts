---
id: "dml/theme-colors"
title: "DrawingML theme color slots, clrMap, tint/shade math, and gradient fills"
format: "OOXML DrawingML"
elements: ["a:clrScheme","p:clrMap","a:schemeClr","a:tint","a:gradFill"]
facts: ["dml.color.schemeSlots","dml.color.tintShade","dml.color.sysAndAlpha","dml.fill.gradFill","dml.themeColors.viewer","dml.color.altColorSpaces","dml.color.sysClrAndPhClr","dml.color.modifierPipeline","dml.fill.variants","dml.fill.pathGradientAndTile","dml.theme.fmtSchemeIndices"]
tests: ["corpus/pptx/p04-theme-colors-gradients.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# DrawingML theme colors and gradients

**What a viewer does with it:** map `bg1`/`tx1`/`bg2`/`tx2` aliases via `p:clrMap`, read `a:clrScheme` RGB colors, evaluate child modifiers in XML order, and resolve fills across `a:fmtScheme` style templates and `a:gradFill`.

## Theme palette, color models, and `clrMap`

Slides resolve `a:schemeClr` tokens through the master/slide `p:clrMap` table before selecting colors inside `/ppt/theme/theme1.xml`. Beyond `a:srgbClr` (`RRGGBB`) and `a:schemeClr`, DrawingML accepts `a:prstClr` (190 named `ST_PresetColorVal` colors), `a:hslClr` (`@hue` in 60 000ths deg, `@sat`/`@lum` in 100 000ths), `a:scrgbClr` (linear RGB in 100 000ths gamma-encoded to sRGB), and `a:sysClr` (where `@lastClr` carries a cached 6-hex snapshot for deterministic output, falling back to `000000` for `windowText` and `FFFFFF` for `window`). Inside `a:fmtScheme` style templates, `a:schemeClr/@val="phClr"` acts as a placeholder substituted by the caller's `*Ref` color.

## Modifier pipeline and `a:fmtScheme` lookup

`a:tint` and `a:shade` adjust RGB channels while preserving `[0, 255]` bounds. General child modifiers (`a:lumMod`/`a:lumOff`, `a:satMod`/`a:satOff`, `a:hueMod`/`a:hueOff`, `a:alpha`/`a:alphaMod`/`a:alphaOff`, `a:comp` 180° hue rotation, and `a:inv` RGB channel inversion) execute strictly in XML document order.

`p:style` references (`a:fillRef`, `a:lnRef`, `a:effectRef`, `p:bgRef`) index into `/ppt/theme/theme1.xml`'s `a:fmtScheme`: `idx=0` means none; `1..999` indexes 1-based into `a:fillStyleLst`, `a:lnStyleLst`, or `a:effectStyleLst`; and `idx >= 1001` indexes `(idx - 1000)` into `a:bgFillStyleLst`.

## Fill types, gradient paths, and viewer checklist

Shape and line styles choose one fill model: `a:noFill` (explicit transparency blocking inherited fills), `a:solidFill`, `a:pattFill` (54 preset hatches using `a:fgClr`/`a:bgClr`), `a:blipFill` (`a:blip` + `a:srcRect` + `a:stretch` or `a:tile`), `a:grpFill` (inheriting the enclosing group fill), or `a:gradFill`.

`a:gradFill/a:gsLst/a:gs` specifies color stops across `0..100000`, paired either with `a:lin/@ang` or with `a:path` (`circle`, `rect`, `shape`) whose `a:fillToRect` insets place the `pos=0` focus and whose `a:tileRect` insets + `@flip` (`none`/`x`/`y`/`xy`) tile the gradient (`@rotWithShape` defaults to `true`).

- Resolve `p:clrMap` aliases and `a:fmtScheme` 1-based / `idx - 1000` templates (binding `phClr`) before running modifiers in XML order.
- Prefer `a:sysClr/@lastClr` over OS theme heuristics and treat `a:noFill` as clearing inherited fills.
- Clamp `tint`/`shade` RGB output inside `[0, 255]` and gradient stop `@pos` to `[0, 100000]`.
