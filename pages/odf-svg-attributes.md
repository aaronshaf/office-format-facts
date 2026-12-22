---
id: "odf/svg-attributes"
title: "ODF SVG attributes (ODF 1.4 Part 3 §19.523–§19.583)"
format: "ODF 1.4 Schema"
elements: ["style:font-face","svg:font-face-name","svg:font-face-format","draw:area-circle","draw:circle","draw:ellipse","svg:radialGradient","draw:area-polygon","draw:area-rectangle","draw:rect","draw:text-box","draw:caption","office:annotation","svg:linearGradient","svg:stop","dr3d:extrude","dr3d:rotate","dr3d:scene","draw:connector","draw:contour-path","draw:contour-polygon","draw:marker","draw:path","draw:polygon","draw:polyline","draw:enhanced-geometry","draw:line","draw:measure","draw:fill-image","draw:frame","draw:custom-shape","draw:control","draw:page-thumbnail","draw:regular-polygon","draw:glue-point","draw:g","chart:chart","chart:coordinate-region","chart:data-label","chart:equation","chart:floor","chart:footer","chart:legend","chart:plot-area","chart:subtitle","chart:title","chart:wall","presentation:placeholder","anim:animateMotion","anim:animateTransform"]
facts: ["odf.svgAttributes.fontFaceNumericMetrics","odf.svgAttributes.fontFaceDescriptorStrings","odf.svgAttributes.circleAndRadialGeometry","odf.svgAttributes.roundedRectangleRadii","odf.svgAttributes.gradientGeometry","odf.svgAttributes.gradientStops","odf.svgAttributes.pathDataViewBoxAndMotion","odf.svgAttributes.extentWidthAndHeight","odf.svgAttributes.originXAndY","odf.svgAttributes.connectorEndpoints","odf.svgAttributes.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF SVG attributes (svg:accent-height–svg:y2)

**What a viewer does with it:** build font metrics for declared faces, resolve circle and gradient geometry, interpret path data through its local coordinate system, size and position shapes and chart elements, and resolve connector endpoints from glue points when coordinates are omitted.

## Concepts

Part 3 §19.523–§19.583 binds a subset of the SVG 1.1 vocabulary into ODF. Most `svg:*` attributes in this range either describe font metrics on `style:font-face` (defined by reference to the SVG font model) or position and size drawing shapes, chart elements, and gradients. Datatypes come from ODF's own list (§18.2, §18.3.x), so a `length` in ODF always carries a unit, while a `coordinate` can be a bare number.

## Font face metrics

`style:font-face` carries integer metrics in font design units. Scale them by `svg:units-per-em` before placing text:

- Baselines and heights: `svg:alphabetic`, `svg:ascent`, `svg:descent`, `svg:cap-height`, `svg:x-height`, `svg:hanging`, `svg:ideographic`, `svg:mathematical`.
- Vertical-writing baselines: `svg:v-alphabetic`, `svg:v-hanging`, `svg:v-ideographic`, `svg:v-mathematical`.
- Stems and slope: `svg:stemh`, `svg:stemv`, `svg:slope`.
- Emphasis rules: `svg:underline-position`/`-thickness`, `svg:overline-position`/`-thickness`, `svg:strikethrough-position`/`-thickness`.

Descriptor strings and keywords include `svg:font-family` and `svg:font-size` (`positiveLength`), plus closed value sets for `svg:font-stretch` (nine tokens from `normal` through `ultra-expanded`), `svg:font-style` (`normal`, `italic`, `oblique`), `svg:font-variant` (`normal`, `small-caps`), and `svg:font-weight` (`normal`, `bold`, and `100`–`900` in steps of 100). String descriptors `svg:bbox`, `svg:panose-1`, `svg:widths`, and `svg:unicode-range` carry font identification data. Two child-element attributes complete the set: `svg:name` on `svg:font-face-name` and `svg:string` on `svg:font-face-format`.

## Circle, ellipse, and radial geometry

- `svg:cx` and `svg:cy` place the center of `draw:area-circle`, `draw:circle`, `draw:ellipse`, and `svg:radialGradient`. Gradient centers accept coordinates or percentages and default to `50%`.
- `svg:r` gives the radius of `draw:area-circle` and `draw:circle` (`length`), and of `svg:radialGradient` (default `50%`). A `draw:circle` without `svg:r` can take its geometry from `svg:x`, `svg:y`, `svg:width`, and `svg:height`.
- `svg:fx` and `svg:fy` set the focal point of `svg:radialGradient`.

## Rounded corners

`svg:rx` and `svg:ry` (`nonNegativeLength`) round the corners of `draw:rect`, `draw:ellipse`, `draw:caption`, `draw:text-box`, and `office:annotation`. If only one is given, its value applies to both axes.

## Gradients

- `svg:linearGradient` endpoints `svg:x1`, `svg:y1` (default `0%`) and `svg:x2`, `svg:y2` (default `100%`) take coordinates or percentages.
- `svg:gradientTransform` (string) applies to linear and radial gradients.
- `svg:gradientUnits` has one legal value, `objectBoundingBox`, and it is the default.
- `svg:spreadMethod` is `pad` (default), `reflect`, or `repeat`.
- Each `svg:stop` carries `svg:offset` (a double or a percentage), `svg:stop-color` (`color`), and `svg:stop-opacity` (`double`).

## Path data, view box, and motion

`svg:d` (`pathData`) sits on `dr3d:extrude`, `dr3d:rotate`, `draw:connector`, `draw:contour-path`, `draw:marker`, and `draw:path`. `svg:viewBox` (four whitespace-separated integers: left, top, width, height) defines the local coordinate system for path data and `draw:points`; the rectangle maps onto the shape's own position and size.

On `anim:animateMotion`, `svg:path` is a `pathData` motion path and `svg:origin` (string) sets the motion origin following the SMIL convention that SVG adopts. On `anim:animateTransform`, `svg:type` is one of `translate`, `scale`, `rotate`, `skewX`, or `skewY`.

## Extents and positions

- `svg:width` and `svg:height` are `length` values on charts (`chart:chart`, `chart:floor` and `chart:wall` as thickness, `chart:legend`, `chart:plot-area` including axis labels, `chart:coordinate-region`), on `dr3d:scene` viewports, on `draw:*` shapes, and on `office:annotation`. `presentation:placeholder` also accepts percentages, relative to the drawing page. `chart:chart` without these values sizes to its window or container. `draw:fill-image` values are overridden by the linked image, so they only estimate size before loading.
- For non-rectangular shapes, the length refers to the bounding box. A `draw:circle` with unequal width and height takes its radius from the smaller value and is centered in the box.
- `svg:x` and `svg:y` are `coordinate` values for chart elements, drawing shapes, scenes, and annotations, measured from the top-left of `chart:chart` where applicable. On `draw:glue-point`, each is a `distance` or percentage: a percentage is relative to the shape center, and a distance is measured from the edge named by `draw:align` when that attribute is present.

## Connector and line endpoints

`svg:x1`, `svg:y1`, `svg:x2`, and `svg:y2` (`coordinate`) define `draw:line`, `draw:measure`, and `draw:connector` endpoints. On `draw:connector` only, `svg:x1`/`svg:y1` may be omitted when `draw:start-shape` is set, and `svg:x2`/`svg:y2` may be omitted when `draw:end-shape` is set; the omitted end sits at the connected glue point.

## Viewer checklist

- Scale font metrics by `svg:units-per-em` before placing baselines and emphasis rules.
- Match font keywords only against their closed sets.
- Default gradient units to `objectBoundingBox`; read percentage positions as fractions of the bounding box.
- Derive a missing `svg:rx` or `svg:ry` from its partner, and use the smaller of width or height as the diameter of an unequal `draw:circle`.
- Interpret path data through `svg:viewBox` before scaling to the shape extent.
- Resolve a connector end from its glue point when the matching coordinate is omitted.
