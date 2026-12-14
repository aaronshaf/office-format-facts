---
id: "odf/draw-connectors-lines"
title: "ODF Draw Connectors, Stroke Styles, Dashes, and Line Markers"
format: "ODF Draw"
elements: ["draw:connector","draw:glue-point","draw:stroke-dash","draw:marker","style:graphic-properties"]
facts: ["odf.draw.connector","odf.draw.strokeWidthCap","odf.draw.strokeDash","odf.draw.markers","odf.draw.gluePoints","odf.draw.connectorGeometryAndIds","odf.draw.gluePointEscapeAndAlign","odf.draw.strokeDashMetricsAndStack","odf.draw.strokeJoinCapAndOpacity","odf.draw.markerCenterAndScaling","odf.draw.linePrimitive","odf.drawConnectorsLines.viewer"]
tests: ["corpus/odp/p08-connectors-lines-arrows.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Draw Connectors, Stroke Styles, Dashes, and Line Markers

**What a viewer does with it:** resolve `draw:connector` endpoints (`@xml:id` over deprecated `@draw:id`), use cached `@svg:d` + `@svg:viewBox` or fall back to `@svg:x1..y2`, look up `draw:stroke-dash` and `draw:marker` definitions in `office:styles`, and skip strokes when `draw:stroke="none"`.

## Connectors, line primitives, and glue points

`<draw:connector>` selects `@draw:type` (`standard` default, `lines`, `line`, `curve`) and links `@draw:start-shape`/`@draw:end-shape` IDREFs to target `@xml:id` values (consumers ignore deprecated `@draw:id` whenever `@xml:id` is present on the same shape). Viewers without dynamic routers can render cached `@svg:d` + `@svg:viewBox` geometry, fall back to `@svg:x1`, `@svg:y1`, `@svg:x2`, `@svg:y2` when shape bindings are absent, and apply `@draw:line-skew` (1 to 3 signed lengths) on `standard` connectors.

`@draw:start-glue-point` / `@draw:end-glue-point` reference standard cardinal midpoints (`0` top, `1` right, `2` bottom, `3` left) or custom `<draw:glue-point>` children (`@draw:id >= 4`, `@svg:x`/`@svg:y` relative to `@draw:align` in `top-left`, `top`, `top-right`, `left`, `center`, `right`, `bottom-left`, `bottom-right`, plus `@draw:escape-direction` in `auto`, `left`, `right`, `up`, `down`, `horizontal`, `vertical`).

Plain `<draw:line>` draws a segment from `(@svg:x1, @svg:y1)` to `(@svg:x2, @svg:y2)` in physical lengths, supporting common draw/layer/z-index/transform/`xml:id` attributes, inline `text:p`/`text:list` labels, custom glue points, and `svg:title`/`svg:desc`.

## Strokes, dashes, opacity, and markers

`style:graphic-properties` sets:

- **Stroke mode, width, color, opacity, caps, joins:** `@draw:stroke` (`none`, `solid`, `dash`), `@svg:stroke-width`, `#RRGGBB` `@svg:stroke-color`, `@svg:stroke-opacity` (`0%..100%` or `0..1`, independent of fill `draw:opacity`), `@svg:stroke-linecap` (`butt`, `round`, `square`), and `@draw:stroke-linejoin` (`miter`, `round`, `bevel`, deprecated `middle`, `none`).
- **Dashes (`draw:stroke-dash` in `office:styles`):** referenced via `@draw:stroke-dash`, defining `draw:name`, `draw:style` (`'rect'|'round'`), `draw:dots1`/`draw:dots1-length`, `draw:dots2`/`draw:dots2-length`, and `draw:distance` (physical lengths or percentages of `svg:stroke-width` excluding end caps). `@draw:stroke-dash-names` paints extra named dashes sequentially atop `@draw:stroke-dash`; explicit `@svg:stroke-linecap` overrides `draw:stroke-dash/@draw:style`.
- **Markers (`draw:marker` strictly in `office:styles`, forbidden in `office:automatic-styles`):** referenced by `@draw:marker-start` / `@draw:marker-end`. Marker `svg:viewBox` / `svg:d` scales uniformly to match `@draw:marker-start-width` / `@draw:marker-end-width`, anchors at top-edge midpoint (`@draw:marker-*-center="false"` default) or bbox midpoint (`"true"`), and rotates with local `+Y` pointing inward along the stroke.

## Viewer checklist

- Resolve connector bindings against `@xml:id` (preferring it over `@draw:id`) and use cached `@svg:d` or fallback `@svg:x1..y2` when appropriate.
- Look up `@draw:stroke-dash`, `@draw:stroke-dash-names`, and `@draw:marker-start`/`end` inside `styles.xml` `office:styles`.
- Skip stroke painting whenever `draw:stroke="none"` regardless of `svg:stroke-width`.
