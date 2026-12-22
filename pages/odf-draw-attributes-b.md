---
id: "odf/draw-attributes-b"
title: "ODF draw attributes B (ODF 1.4 Part 3 §19.131–§19.169)"
format: "ODF 1.4 Schema"
elements: ["draw:custom-shape","draw:layer","draw:fill-image","draw:gradient","draw:hatch","draw:marker","draw:opacity","draw:stroke-dash","svg:linearGradient","svg:radialGradient","draw:circle","draw:ellipse","draw:connector","draw:glue-point","draw:enhanced-geometry"]
facts: ["odf.drawAttributesB.hostMap","odf.drawAttributesB.layerDisplayAndNames","odf.drawAttributesB.hatchAndDashPatterns","odf.drawAttributesB.gradientOpacityAndArcEnds","odf.drawAttributesB.connectorEndAndEscape","odf.drawAttributesB.customShapeEngineAndData","odf.drawAttributesB.enhancedPathGrammar","odf.drawAttributesB.extrusionSwitchesAndShading","odf.drawAttributesB.extrusionLighting","odf.drawAttributesB.extrusionGeometryAndCamera","odf.drawAttributesB.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF draw attributes (data–extrusion-viewpoint)

**What a viewer does with it:** dispatch each `draw:*` attribute in this slice by host element—layer visibility and display labels, hatch and stroke-dash patterns, gradient/opacity/arc endpoints, connector terminations, custom-shape engines, `draw:enhanced-path` subpaths, and 3D extrusion shading, lighting, and camera geometry.

## Concepts

Part 3 §19.131–§19.169 covers display controls, resource naming, dash/hatch geometry, endpoint attributes, enhanced custom-shape paths, and the full 3D extrusion parameter block on `draw:enhanced-geometry`. Shared local names such as `draw:distance` and `draw:display-name` change units or role depending on the parent element, so element context drives interpretation.

## Layers and display names

- `draw:display` on `draw:layer` — selects output medium visibility (`always` default, `screen`, `printer`, or `none`).
- `draw:display-name` on `draw:fill-image`, `draw:gradient`, `draw:hatch`, `draw:marker`, `draw:opacity`, `draw:stroke-dash`, `svg:linearGradient`, and `svg:radialGradient` — UI presentation label; falls back to the internal resource name when omitted.

## Hatch and dash patterns

- `draw:distance` — length between parallel hatch lines on `draw:hatch`; length or `svg:stroke-width` percentage gap between dashes on `draw:stroke-dash`.
- `draw:dots1`, `draw:dots1-length`, `draw:dots2`, `draw:dots2-length` on `draw:stroke-dash` — integer dash counts and length-or-percent dash sizes for two alternating dash runs.

## Gradient, opacity, and arc endpoints

- `draw:end` on `draw:opacity` — terminal `0%` (transparent) to `100%` (opaque) stop paired with `draw:start`.
- `draw:end-color` and `draw:end-intensity` on `draw:gradient` — terminal gradient color paired with `draw:start-color`, with intensity defaulting to `100%`.
- `draw:end-angle` on `draw:circle` and `draw:ellipse` — closing sweep angle when `draw:kind` is `arc`, `cut`, or `section`.

## Connector ends and glue escape directions

- `draw:end-shape` on `draw:connector` — IDREF identifying the destination shape.
- `draw:end-glue-point` on `draw:connector` — non-negative integer matching a `draw:glue-point` `draw:id` on the target shape (ignored when detached).
- `draw:escape-direction` on `draw:glue-point` — outgoing routing constraint (`auto`, `left`, `right`, `up`, `down`, `horizontal`, or `vertical`).

## Custom shape engines and enhanced paths

- `draw:engine` and `draw:data` on `draw:custom-shape` — `draw:engine` selects a specialized renderer without modifying shape geometry; `draw:data` supplies engine-specific parameters only when `draw:engine` is present.
- `draw:enhanced-path` on `draw:enhanced-geometry` — compact path string with single-letter commands (`M`, `L`, `C`, `Q`, `Z`, `N`, `F`, `S`, `A`, `B`, `V`, `W`, `G`, `T`, `U`, `X`, `Y`), `.` decimals, `$N` modifier lookups into `draw:modifiers`, and `?name` formula lookups into child `draw:equation` elements. Subpath sets end on `N` (even-odd fill, undefined current point), and syntax errors or missing current points leave behavior undefined.

## Extrusion switches, lighting, and camera geometry

On `draw:enhanced-geometry`:

- **Switches and shading:** `draw:extrusion` (default `false`), `draw:extrusion-allowed` (default `false`), `draw:extrusion-color` (default `false`, uses `draw:secondary-fill-color` from the shape's graphic style), `draw:extrusion-metal` (default `false`; true uses RGB(200, 200, 200) gray specular highlights and adds `15%` specularity), and `draw:extrusion-number-of-line-segments` (default `30`).
- **Lighting and surface response:** `draw:extrusion-brightness` (`33%`), `draw:extrusion-diffusion` (`0%`), `draw:extrusion-light-face` (`true`), `draw:extrusion-shininess` (`50%`), `draw:extrusion-specularity` (`0%`), plus first light (`(5 0 1)`, harsh `true`, level `66%`) and second light (`(-5 0 1)`, harsh `true`, level `66%`).
- **Geometry and camera:** `draw:extrusion-depth` (`36pt 0`, total length plus forward `[0, 1]` fraction), `draw:extrusion-origin` (`0.5 -0.5` in `[-0.5, 0.5]` shape-size fractions), `draw:extrusion-rotation-angle` (`0 0` for x/y; z from `draw:transform` on `draw:custom-shape`, composed z, y, x), `draw:extrusion-rotation-center` (geometric center if omitted), `draw:extrusion-skew` (`50 45`, parallel `dr3d:projection` only), and `draw:extrusion-viewpoint` (`(3.5cm -3.5cm 25cm)`).

## Viewer checklist

- Gate layer rendering on `draw:display` per screen versus print medium; default is `always`.
- Use `draw:display-name` only for UI labels and fall back to internal resource names when absent.
- Scale percentage `draw:distance` and `draw:dots*-length` values against `svg:stroke-width` on stroke-dash definitions.
- Apply `draw:end-intensity` to `draw:end-color`, blend `draw:opacity` between start and end, and clip circle/ellipse arcs at `draw:end-angle`.
- Ignore `draw:end-glue-point` when `draw:end-shape` is unset and obey `draw:escape-direction` axes on glue points.
- Ignore `draw:data` unless `draw:engine` is present, without letting `draw:engine` alter base geometry.
- Resolve `$modifier` and `?equation` tokens before interpreting `draw:enhanced-path` opcodes and reset current point on `N`.
- Render 3D extrusion only when enabled, applying z-y-x rotation order, two default lights, metallic gray specular boost, and parallel-only skew.
