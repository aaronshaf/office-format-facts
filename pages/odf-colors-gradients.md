---
id: "odf/colors-gradients"
title: "ODF baked hex colors, opacity percentages, and named draw:gradient styles"
format: "ODF 1.4 Drawing"
elements: ["draw:fill-color","draw:opacity","draw:gradient","draw:fill-gradient-name"]
facts: ["odf.color.hexLiterals","odf.color.drawOpacity","odf.gradient.decl","odf.themeColors.viewer","odf.color.drawFillEnum","odf.color.hatchAndFillImage","odf.color.opacityGradient","odf.gradient.geometryAndIntensity","odf.gradient.multiStop","odf.color.loextTheme"]
tests: ["corpus/odp/p04-theme-colors-gradients.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF shape colors and named gradients

**What a viewer does with it:** dispatch `draw:fill` across its five fill modes, resolve named `<draw:gradient>`, `<draw:hatch>`, `<draw:fill-image>`, and `<draw:opacity>` masks inside `office:styles`, and apply baked `#rrggbb` literals or LibreOffice multi-stop/theme extensions.

## Baked colors, fill modes, and theme extensions

Unlike OOXML late-bound theme slots, ODF stores resolved `#rrggbb` fills inline on `draw:fill-color` and `fo:color`. `draw:fill` selects `none`, `solid`, `gradient` (`draw:fill-gradient-name`), `hatch` (`draw:fill-hatch-name`, with `draw:fill-hatch-solid="true"` painting `draw:fill-color` underneath), or `bitmap` (`draw:fill-image-name`). `<draw:hatch>` defines `single`/`double`/`triple` line patterns (`draw:distance`, `draw:rotation`), while `<draw:fill-image>` loads `xlink:href` or `office:binary-data` tiled or stretched per `style:repeat`, `draw:fill-image-width`/`height`, and `draw:fill-image-ref-point`.

When LibreOffice exports theme-linked colors, `loext:theme`/`loext:theme-colors` declares 12 named `loext:color` slots and `loext:fill-complex-color` / `loext:char-complex-color` / `loext:line-complex-color` carry `loext:transformation` (`lummod`, `lumoff`, `tint`, `shade`) while preserving the pre-resolved `#rrggbb` fallback on standard ODF attributes.

## Named gradients, opacity masks, and multi-stop ramps

`<draw:gradient>` supports `linear`, `axial` (symmetric `end -> start -> end`), `radial`, `ellipsoid`, `square`, and `rectangular` styles configured by `draw:cx`/`draw:cy` focal percentages, `draw:border` solid outer margin, `draw:angle` (unitless tenths of a degree or `deg`/`rad`/`grad`), and `draw:start-intensity`/`draw:end-intensity` (scaling RGB channels toward black, never alpha). Translucency comes either from flat `draw:opacity` (`0%..100%`) or a named alpha ramp referenced via `draw:opacity-name` pointing at `office:styles/draw:opacity` (`draw:start`, `draw:end`, and matching gradient geometry).

Multi-stop gradients add child `loext:gradient-stop` (or ODF 1.4 `draw:gradient-stop`) elements carrying `svg:offset` and `loext:color-type`/`loext:color-value` alongside two-stop `draw:start-color`/`draw:end-color` fallbacks, or use `svg:linearGradient` / `svg:radialGradient` with `svg:stop` inside `office:styles`.

## Viewer checklist

- Dispatch `draw:fill` across `none`, `solid`, `gradient`, `hatch` (+ `draw:fill-hatch-solid`), and `bitmap` against `office:styles`.
- Darken gradient endpoints with `draw:start-intensity`/`draw:end-intensity` before interpolating, and apply `draw:opacity-name` alpha masks across any fill mode.
- Read `loext:gradient-stop`/`draw:gradient-stop` or `svg:*Gradient` stops when present, falling back cleanly to `draw:start-color`/`draw:end-color` and `#rrggbb` literals.
