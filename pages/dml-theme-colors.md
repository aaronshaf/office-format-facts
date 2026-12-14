---
id: "dml/theme-colors"
title: "DrawingML theme color slots, clrMap, tint/shade math, and gradient fills"
format: "OOXML DrawingML"
elements: ["a:clrScheme","p:clrMap","a:schemeClr","a:tint","a:gradFill"]
facts: ["dml.color.schemeSlots","dml.color.tintShade","dml.color.sysAndAlpha","dml.fill.gradFill","dml.themeColors.viewer","dml.color.altColorSpaces","dml.color.sysClrAndPhClr","dml.color.modifierPipeline","dml.fill.variants","dml.fill.pathGradientAndTile","dml.theme.fmtSchemeIndices","dml.color.clrMapOverride"]
tests: ["corpus/pptx/p04-theme-colors-gradients.pptx","corpus/pptx/p09-fmtscheme-sysclr-geom.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# DrawingML theme colors and gradients

**What a viewer does with it:** resolve `p:clrMap` / `p:clrMapOvr` scheme aliases to `a:clrScheme` slots, apply child color modifiers strictly in XML order, look up `a:fmtScheme` style templates (binding `phClr`), and evaluate `a:gradFill` and variant fills.

## Theme palette, `clrMap` overrides, and color spaces

`a:clrScheme` defines 12 theme slots: `dk1`, `lt1`, `dk2`, `lt2`, `accent1`, `accent2`, `accent3`, `accent4`, `accent5`, `accent6`, `hlink`, and `folHlink`. Slide masters alias `bg1` -> `lt1`, `tx1` -> `dk1`, `bg2` -> `lt2`, and `tx2` -> `dk2` via `p:clrMap`. On slides and slide layouts, `p:clrMapOvr` either reuses the enclosing master map through `a:masterClrMapping` (or when `p:clrMapOvr` is omitted) or locally rebinds all 12 attributes (`bg1`, `tx1`, `bg2`, `tx2`, `accent1`..`accent6`, `hlink`, `folHlink`) through `a:overrideClrMapping`, cascading `slide p:clrMapOvr` -> `slideLayout p:clrMapOvr` -> `slideMaster p:clrMap`.

DrawingML colors come from six models:

- `a:srgbClr` — 6-hex `RRGGBB` value.
- `a:schemeClr` — theme slot/alias lookup (`val="phClr"` substitutes the caller's `*Ref` color inside `a:fmtScheme` templates).
- `a:prstClr` — 190 named `ST_PresetColorVal` presets mapped to sRGB.
- `a:hslClr` — `@hue` in 60 000ths of a degree; `@sat` and `@lum` in 100 000ths.
- `a:scrgbClr` — linear RGB in 100 000ths gamma-encoded to sRGB.
- `a:sysClr` — OS palette slot (`windowText`, `window`, `btnFace`) with cached 6-hex `@lastClr` for deterministic rendering (fallback `windowText -> 000000`, `window -> FFFFFF`).

## Modifier pipeline and `a:fmtScheme` indices

`a:tint` and `a:shade` (fixed-point modifiers in 100 000ths) clamp mixed sRGB channels cleanly inside `[0, 255]`, while identity boundaries leave base channels unchanged. Child color modifiers execute strictly in XML document order:

- `a:lumMod` / `a:lumOff`: `L' = L * lumMod + lumOff` in HLS.
- `a:satMod` / `a:satOff` and `a:hueMod` / `a:hueOff`: scale and shift HLS saturation and hue.
- `a:alpha`, `a:alphaMod`, `a:alphaOff`: `a:alpha/@val` sets base opacity in 100 000ths (`0` = transparent, `100000` = opaque), scaled by `a:alphaMod` and shifted by `a:alphaOff`.
- `a:comp` (180° hue rotation) and `a:inv` (RGB channel inversion `1 - c`).

Style references index into `/ppt/theme/theme1.xml`'s `a:fmtScheme` (each list containing at least 3 entries): `idx = 0` selects an empty fill/line/effect; `1..999` indexes 1-based into `a:fillStyleLst`, `a:lnStyleLst`, or `a:effectStyleLst`; and `idx >= 1001` indexes `(idx - 1000)` into `a:bgFillStyleLst` (subtracting 1000 and binding `phClr`).

## Fill types, gradient paths, and viewer checklist

Fills select one variant: `a:noFill` (explicit transparency overriding inherited fills), `a:solidFill`, `a:pattFill` (54 preset hatches using `a:fgClr` and `a:bgClr`), `a:blipFill` (`a:blip` with `a:srcRect` and `a:stretch` or `a:tile`), `a:grpFill` (inheriting the enclosing group fill), or `a:gradFill`.

`a:gradFill/a:gsLst/a:gs` places stops at `@pos` clamped within `[0, 100000]`. Gradients pair stops with either `a:lin/@ang` (60 000ths of a degree) or `a:path` (`circle` radial/elliptical from `a:fillToRect` outward, `rect` concentric toward `a:fillToRect`, or `shape` contour inward from outline). `a:fillToRect` uses 100 000th insets to place the `pos = 0` focus, `a:tileRect` tiles sub-box offsets per `@flip` mode, and `@rotWithShape` defaults to `true`.

- Resolve `slide -> slideLayout -> slideMaster` `p:clrMapOvr` / `p:clrMap` aliases before reading `a:clrScheme`.
- Evaluate `a:fmtScheme` 1-based (`1..999`) and `(idx - 1000)` (`>= 1001`) templates while binding `phClr`, then run child modifiers in XML order.
- Clamp `tint`/`shade` RGB channels to `[0, 255]` and gradient stop `@pos` to `[0, 100000]`.
- Prefer `a:sysClr/@lastClr` for deterministic rendering and treat `a:noFill` as clearing inherited fills.
