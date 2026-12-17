---
id: "ecma/wml-document-background"
title: "WordprocessingML document background (ECMA-376 Part 1 §17.2.1)"
format: "OOXML"
elements: ["w:background","w:drawing","themeColor","Theme part"]
facts: ["ecma.wmlBackground.pageWideScope","ecma.wmlBackground.fillTypes","ecma.wmlBackground.drawingChild","ecma.wmlBackground.colorAttribute","ecma.wmlBackground.themeColorWins","ecma.wmlBackground.noColorMeansNone","ecma.wmlBackground.themeColorReference","ecma.wmlBackground.themeTint","ecma.wmlBackground.themeShade","ecma.wmlBackground.themeTransformPipeline","ecma.wmlBackground.stThemeColor","ecma.wmlBackground.layeredExamplePattern","ecma.wmlBackground.ctBackground","ecma.wmlBackground.displayBackgroundShapeGate","ecma.wmlBackground.discouragedDualColor","ecma.wmlBackground.autoContrast","ecma.wmlBackground.documentPlacement","ecma.wmlBackground.srgbEncoding","ecma.wmlBackground.effectAnyDrawingMl","ecma.wmlBackground.clrSchemeIndexPath"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Document background

**What a viewer does with it:** paint the page backdrop from `w:background` on the `w:document` root before composing body content, respecting settings that gate whether backgrounds appear.

## Fill sources

`w:background` may supply:

- **Flat color** via `color` (RGB hex in sRGB, or `auto` for contrast-aware choice)
- **Themed color** via `themeColor`, optionally adjusted by `themeTint` or `themeShade`
- **Rich fills** via an optional `w:drawing` child hosting DrawingML effects

When **themeColor** is present, ignore any simultaneous `color` attribute; resolve the theme slot through Settings `clrSchemeMapping` and the Theme part, applying HSL tint or shade transforms.

If neither `color` nor `themeColor` is set, treat the page as having no document background from this element.

## Rendering order

Composite theme-resolved color under any gradient or blip geometry in the drawing subtree. Reuse the same DrawingML renderer used for inline shapes.

Check **displayBackgroundShape** in settings before painting backgrounds or related watermark shapes in layout view.