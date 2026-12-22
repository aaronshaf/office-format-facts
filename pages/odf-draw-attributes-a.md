---
id: "odf/draw-attributes-a"
title: "ODF draw attributes A (ODF 1.4 Part 3 §19.111–§19.130)"
format: "ODF 1.4 Schema"
elements: ["draw:glue-point","draw:gradient","draw:opacity","draw:applet","draw:caption","draw:text-box","draw:object-ole","draw:regular-polygon","draw:enhanced-geometry","draw:control","draw:frame","draw:hatch","presentation:dim","office:annotation"]
facts: ["odf.drawAttributesA.hostMap","odf.drawAttributesA.gluePointAlign","odf.drawAttributesA.gradientOpacityGeometry","odf.drawAttributesA.appletPayload","odf.drawAttributesA.captionLinking","odf.drawAttributesA.textBoxChain","odf.drawAttributesA.graphicClassNames","odf.drawAttributesA.colorByHost","odf.drawAttributesA.regularPolygonModel","odf.drawAttributesA.concentricGradientFill","odf.drawAttributesA.framesFormsAndRadius","odf.drawAttributesA.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF draw attributes (align–cy)

**What a viewer does with it:** dispatch each early `draw:*` attribute by its host element—glue alignment, gradient geometry, captions and text chains, graphic style stacks, polygon models, form links, frame mirrors, and corner rounding—before painting shapes or running embedded objects.

## Concepts

Part 3 §19.111–§19.130 is the opening slice of the general drawing-attribute catalog. The same local names recur on different parents with different semantics (`draw:color` on hatches versus presentation dims, for example), so consumers must key off the element, not the QName alone.

## Glue points

- `draw:align` on `draw:glue-point` — picks one of eight fixed bbox anchors (corner, edge, or center tokens from the schema). Apply `svg:x` and `svg:y` after choosing that anchor.

## Gradient and opacity definitions

On `draw:gradient` and `draw:opacity`:

- `draw:angle` — spins the interpolation axis (ignored for radial-style ramps).
- `draw:border` — percent scaling a solid border band; uses the start stop for most styles and the end stop for axial ramps.
- `draw:cx` / `draw:cy` — percent center for `ellipsoid`, `radial`, `rectangular`, or `square` gradient geometry.

## Applets, OLE, and styles

- `draw:archive` / `draw:code` on `draw:applet` — string payload analogous to legacy HTML applet archive and entry-class metadata.
- `draw:class-id` on `draw:object-ole` — OLE class token.
- `draw:class-names` — whitespace-separated graphic-family style names, applied in order on most draw and dr3d shapes plus captions and annotations. When `draw:style-name` is also set, that single style runs before the `class-names` list.

## Captions, annotations, and text overflow

- `draw:caption-id` — IDREF on many draw hosts (and `dr3d:scene`) pointing at the `draw:text-box` that holds caption text.
- `draw:caption-point-x` / `draw:caption-point-y` — leader target on `draw:caption` or `office:annotation`.
- `draw:chain-next-name` on `draw:text-box` — name of the next box when story text overflows.

## Colors, polygons, and enhanced geometry

- `draw:color` — hatch line ink on `draw:hatch`; dim overlay fill on `presentation:dim`.
- `draw:concave` / `draw:corners` on `draw:regular-polygon` — convex models use `corners` vertices scaled to `svg:width`/`svg:height`; `concave` true doubles the vertex count for stars and needs `draw:sharpness` from a later entry.
- `draw:concentric-gradient-fill-allowed` on `draw:enhanced-geometry` — boolean defaulting to `false`; when true, concentric fills may follow custom shape paths.

## Forms, frames, and rounded boxes

- `draw:control` on `draw:control` — IDREF to the form control definition.
- `draw:copy-of` on `draw:frame` — mirrors another frame’s content while keeping this frame’s placement and style (handy for repeated logos).
- `draw:corner-radius` on `draw:caption`, `draw:rect`, `draw:text-box`, and `office:annotation` — non-negative corner rounding; on rectangles, `svg:rx`/`svg:ry` override and ignore `draw:corner-radius`.

## Viewer checklist

- Resolve glue-point alignment before connector routing.
- Apply gradient angle, border, and cx or cy only on `draw:gradient` and `draw:opacity` definitions.
- Match `caption-id` to a text-box id and draw leaders to caption-point coordinates when present.
- Chain overflowing text through `draw:chain-next-name` in document order.
- Layer `draw:style-name` ahead of `draw:class-names` graphic styles.
- Build regular polygons from `concave` and `corners`, doubling vertices for star mode.
- Honor `concentric-gradient-fill-allowed` on enhanced geometry before warping fills.
- Prefer `svg:rx` and `svg:ry` over `draw:corner-radius` on rectangles.