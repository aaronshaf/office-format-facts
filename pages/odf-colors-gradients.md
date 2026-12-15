---
id: "odf/colors-gradients"
title: "ODF baked hex colors, opacity percentages, and named draw:gradient styles"
format: "ODF 1.4 Drawing"
elements: ["draw:fill-color","draw:opacity","draw:gradient","draw:fill-gradient-name"]
facts: ["odf.color.hexLiterals","odf.color.drawOpacity","odf.gradient.decl","odf.themeColors.viewer","odf.color.drawFillEnum","odf.color.hatchAndFillImage","odf.color.opacityGradient","odf.gradient.geometryAndIntensity","odf.gradient.multiStop","odf.color.loextTheme","odf.gradient.stepCount","odf.color.bitmapTilePhysicalDpiAndBackdrop","odf.color.bitmapTileRefPointOffsetFormula"]
tests: ["corpus/odp/p04-theme-colors-gradients.odp","corpus/odp/p09-fmtscheme-sysclr-geom.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF shape colors and named gradients

**What a viewer does with it:** dispatch `draw:fill` across its five fill modes, look up `<draw:gradient>`, `<draw:hatch>`, `<draw:fill-image>`, and `<draw:opacity>` declarations inside `office:styles`, apply discrete `draw:gradient-step-count` banding when requested, and read baked `#rrggbb` literals or LibreOffice theme/multi-stop extensions.

## Baked colors, fill modes, and theme extensions

Unlike OOXML late-bound theme slots, standard ODF graphic and text properties encode resolved `#rrggbb` hex literals directly on `draw:fill-color` and `fo:color`. `draw:fill` selects one of five modes:

- `none` — unfilled transparent interior.
- `solid` — flat fill using `draw:fill-color`.
- `gradient` — looks up `office:styles/draw:gradient` via `draw:fill-gradient-name`.
- `hatch` — looks up `office:styles/draw:hatch` via `draw:fill-hatch-name` (`single`, `double`, `triple` styles with `draw:name`, `draw:color`, `draw:distance`, `draw:rotation`), with `draw:fill-hatch-solid` painting `draw:fill-color` underneath.
- `bitmap` — looks up `draw:fill-image` via `draw:fill-image-name` (`xlink:href` or inline `office:binary-data`) with `style:repeat` (`repeat` default, `no-repeat`, `stretch`), `draw:fill-image-ref-point` (`top-left`..`bottom-right` alignment origin, resolving tile phase as `fraction * (container - tile) + offsetRatio * tile` with `draw:fill-image-ref-point-x`/`-y`), `draw:fill-color` painting behind transparent/unfilled tile regions, and `draw:fill-image-width`/`draw:fill-image-height` (when `0` or omitted, native tile size comes from the image's embedded physical density — JPEG JFIF DPI or PNG `pHYs` px/m — falling back to 96 DPI only when no physical density is stored, e.g. `512x512` at 300 DPI -> `122.88pt` tile).

In LibreOffice Extended ODF files, `loext:theme`/`loext:theme-colors` declares 12 named `loext:color` slots and `loext:fill-complex-color`, `loext:char-complex-color`, and `loext:line-complex-color` carry `loext:transformation` modifiers (`lummod`, `lumoff`, `tint`, `shade`), while preserving the resolved `#rrggbb` fallback on standard ODF color attributes.

## Named gradients, step counts, opacity masks, and multi-stop ramps

`<draw:gradient>` in `office:styles` defines `draw:start-color`, `draw:end-color`, `draw:style` (`linear`, `axial` symmetric `end -> start -> end`, `radial`, `ellipsoid`, `square`, `rectangular`, `rectangle`), focal coordinates `draw:cx` and `draw:cy` (`0%..100%`), solid outer band `draw:border` (`0%..100%`), `draw:start-intensity` / `draw:end-intensity` (darkening RGB channels toward black, never alpha), and `draw:angle`. Under the ODF 1.3/1.4 `angle` datatype, unitless `draw:angle` values are degrees (alongside explicit `deg`, `grad`, or `rad`) measured clockwise from vertical; legacy ODF 1.1 files wrote unitless `0.1`-degree integers.

On `style:graphic-properties` and `style:drawing-page-properties`, `draw:gradient-step-count` controls banding: `0` selects smooth resolution-dependent interpolation, `1` and `2` are forbidden, and integers `>= 3` render that exact count of discrete color bands (values `> 256` permitted).

Translucency uses either flat `draw:opacity` (`0%`..`100%`) inside `style:graphic-properties` or a named alpha ramp referenced by `draw:opacity-name` pointing to `office:styles/draw:opacity` (`draw:start`, `draw:end`, plus `draw:style`, `draw:cx`, `draw:cy`, `draw:angle`, `draw:border`), modulating alpha over any `draw:fill`.

Multi-stop gradients add child `loext:gradient-stop` or `draw:gradient-stop` elements (`svg:offset`, `loext:color-type` `'rgb'|'theme'`, `loext:color-value`) alongside two-stop `draw:start-color`/`draw:end-color` fallbacks, or declare `svg:linearGradient` / `svg:radialGradient` with `svg:stop` in `office:styles`.

## Viewer checklist

- Evaluate `#rrggbb` solid fills directly and dispatch `draw:fill` across `none`, `solid`, `gradient`, `hatch` (+ `draw:fill-hatch-solid`), and `bitmap`.
- Apply `draw:start-intensity`/`draw:end-intensity` to RGB channels, treat ODF 1.3/1.4 unitless `draw:angle` as degrees, and honor `draw:gradient-step-count` (`0` smooth, `>= 3` discrete bands).
- Modulate fill alpha with `draw:opacity` or `draw:opacity-name` masks, and read `loext:gradient-stop`/`draw:gradient-stop` or `svg:*Gradient` stops when present.
