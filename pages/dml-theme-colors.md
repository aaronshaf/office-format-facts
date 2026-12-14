---
id: "dml/theme-colors"
title: "DrawingML theme color slots, clrMap, tint/shade math, and gradient fills"
format: "OOXML DrawingML"
elements: ["a:clrScheme","p:clrMap","a:schemeClr","a:tint","a:gradFill"]
facts: ["dml.color.schemeSlots","dml.color.tintShade","dml.color.sysAndAlpha","dml.fill.gradFill","dml.themeColors.viewer"]
tests: ["corpus/pptx/p04-theme-colors-gradients.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# DrawingML theme colors and gradients

**What a viewer does with it:** map `bg1`/`tx1`/`bg2`/`tx2` aliases via `p:clrMap`, read `a:clrScheme` RGB colors, apply bounded `[0, 255]` `tint`/`shade` transforms, and clamp `a:gradFill` stop positions inside `[0, 100000]`.

## Theme palette and `clrMap`

Slides resolve `a:schemeClr` tokens through the master/slide `p:clrMap` table before selecting colors inside `/ppt/theme/theme1.xml`. `a:tint` and `a:shade` adjust RGB channels while preserving valid byte bounds.

## Gradient stops and viewer checklist

`a:gradFill/a:gsLst/a:gs` specifies color stops across `0..100000` with optional linear angle `a:lin/@ang`.

- Resolve `p:clrMap` aliases before theme lookup.
- Keep `tint`/`shade` RGB output inside `[0, 255]`.
- Clamp gradient stop `@pos` to `[0, 100000]`.
