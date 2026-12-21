---
id: "odf/draw-name-contexts"
title: "ODF draw:name roles across shapes, styles, layers, and pages"
format: "ODF 1.4 Drawing"
elements: ["draw:name","draw:frame","draw:g","draw:page","draw:layer","draw:gradient","draw:equation"]
facts: ["odf.drawName.general","odf.drawName.primitiveShapes","odf.drawName.framesAndGroups","odf.drawName.officeStyleDefinitions","odf.drawName.svgGradientNames","odf.drawName.layers","odf.drawName.pages","odf.drawName.enhancedGeometry","odf.drawName.scene3dAndParam","odf.drawName.deprecatedAnnotation","odf.drawName.viewer"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF draw:name contexts

**What a viewer does with it:** interpret `draw:name` on each host element—canvas object id, `office:styles` registry key (`styleName`), layer token matched by `@draw:layer`, unique slide/page handle, geometry equation label, 3D object id, or deprecated annotation label—before resolving fills, visibility, or navigation targets.

## Canvas shapes, frames, and groups

Primitive drawing elements (`draw:rect`, `draw:line`, `draw:polyline`, `draw:polygon`, `draw:regular-polygon`, `draw:path`, `draw:circle`, `draw:ellipse`, `draw:connector`, `draw:caption`, `draw:measure`, `draw:control`, `draw:custom-shape`, `draw:page-thumbnail`) and 3D scene nodes (`dr3d:scene`, `dr3d:cube`, `dr3d:sphere`, `dr3d:extrude`, `dr3d:rotate`) carry optional `draw:name` with datatype `string` (§18.2) as referencable instance labels (§10.3.x, §10.5.x). `draw:frame` and `draw:g` use the same string datatype to name anchored frames (§10.4.2) and grouped subtrees (§10.3.15).

## Named fill, stroke, and opacity styles

`draw:gradient`, `draw:hatch`, `draw:fill-image`, `draw:marker`, `draw:stroke-dash`, and `draw:opacity` declarations in `office:styles` (§16.42.x) use `styleName` `draw:name` keys selected from graphic properties via `draw:fill-gradient-name`, `draw:fill-hatch-name`, `draw:fill-image-name`, `draw:marker-start-name`, `draw:marker-end-name`, `draw:stroke-dash-names`, and `draw:opacity-name`. `svg:linearGradient` and `svg:radialGradient` entries also use `styleName` names but bind only through `draw:fill-gradient-name`; they are not `draw:opacity-name` targets, and combining both selectors on one style has unspecified behavior.

## Layers, pages, geometry, and parameters

`draw:layer` (§10.2.3) publishes string layer ids consumed by shape `@draw:layer` (§19.189). `draw:page` (§10.2.4) requires a document-unique string `draw:name`, synthesizable when omitted. `draw:equation` inside enhanced geometry (§10.2.5) names individual formulae. `draw:param` (§10.4.9) instead names runtime parameter slots. Deprecated `office:annotation` (§14.1) historically used `draw:name`; prefer `office:name`.

## Viewer checklist

- Index string `draw:name` on canvas objects, layers, and pages; keep page names unique per document.
- Resolve `styleName` registry entries in `office:styles` before painting fills, hatches, markers, dashes, or opacity ramps.
- Do not route `draw:opacity-name` to SVG gradient declarations; treat `draw:param` names separately from drawable ids.