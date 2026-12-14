---
id: "odf/colors-gradients"
title: "ODF baked hex colors, opacity percentages, and named draw:gradient styles"
format: "ODF 1.4 Drawing"
elements: ["draw:fill-color","draw:opacity","draw:gradient","draw:fill-gradient-name"]
facts: ["odf.color.hexLiterals","odf.color.drawOpacity","odf.gradient.decl","odf.themeColors.viewer"]
tests: ["corpus/odp/p04-theme-colors-gradients.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF shape colors and named gradients

**What a viewer does with it:** read `#rrggbb` `draw:fill-color` literals and `draw:opacity` percentages directly from `style:graphic-properties`, and look up `draw:fill-gradient-name` inside `office:styles/draw:gradient`.

## Baked colors vs named gradients

Unlike OOXML late-bound theme slots, ODF stores resolved `#rrggbb` fills inline while placing two-stop `<draw:gradient>` declarations inside `office:styles` (`styles.xml`).

## Viewer checklist

- Resolve `draw:fill-gradient-name` against `office:styles/draw:gradient`.
- Read `#rrggbb` literals directly without theme lookup.
- Differentiate `draw:fill="solid"` from `draw:fill="gradient"`.
