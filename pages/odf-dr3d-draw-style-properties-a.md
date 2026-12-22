---
id: "odf/dr3d-draw-style-properties-a"
title: "ODF dr3d and draw style properties A (ODF 1.4 Part 3 §20.74–§20.149)"
format: "ODF 1.4 Schema"
elements: ["style:graphic-properties","style:drawing-page-properties","dr3d:scene","dr3d:extrude","dr3d:rotate","dr3d:cube","dr3d:sphere","draw:text-box","draw:caption","draw:connector","draw:floating-frame","draw:image","draw:measure","draw:marker","draw:fill-image","draw:gradient","draw:hatch"]
facts: ["odf.dr3dDrawStyleProperties.hostMap","odf.dr3dDrawStyleProperties.dr3dMaterialColorsAndShadow","odf.dr3dDrawStyleProperties.dr3dExtrusionRotationAndSegments","odf.dr3dDrawStyleProperties.dr3dCullingLightingAndNormals","odf.dr3dDrawStyleProperties.dr3dTextureMapping","odf.dr3dDrawStyleProperties.textBoxAutoGrowAndFit","odf.dr3dDrawStyleProperties.pageBackgroundAndAreaFills","odf.dr3dDrawStyleProperties.bitmapFillSizingAndAnchorOffsets","odf.dr3dDrawStyleProperties.captionCalloutGeometry","odf.dr3dDrawStyleProperties.bitmapColorChannelAndToneFilters","odf.dr3dDrawStyleProperties.embeddedAspectAndFloatingFrames","odf.dr3dDrawStyleProperties.connectorEndLineSpacing","odf.dr3dDrawStyleProperties.measureAndDimensionGuides","odf.dr3dDrawStyleProperties.strokeStartAndEndMarkers","odf.dr3dDrawStyleProperties.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF dr3d and draw style properties A (dr3d:ambient-color–draw:measure-align)

**What a viewer does with it:** apply the 76 3D and drawing style-property attributes in ODF 1.4 Part 3 §20.74–§20.149—covering 3D material shading, mesh tessellation, culling, and textures, text-box growth and fitting, page and shape area fills, callout captions, raster tone filters, floating-frame chrome, connector exit spacing, dimension guides, and stroke endpoint markers.

## Concepts

Of the 76 keys in §20.74–§20.149, 63 belong exclusively on `style:graphic-properties` (§17.21): all 24 `dr3d:*` attributes (§20.74–§20.97) plus 39 `draw:*` attributes. One attribute (`draw:background-size`, §20.100) belongs exclusively on `style:drawing-page-properties` (§17.25). Twelve area-fill and gradient-band keys (`draw:fill` through `draw:fill-image-width`, §20.118–§20.128, plus `draw:gradient-step-count`, §20.137) are shared by both containers.

## 3D materials, shadows, and geometry

Four `color` attributes on `style:graphic-properties` parameterize 3D surface appearance: `dr3d:specular-color` (§20.91), `dr3d:ambient-color` (§20.74, referencing §19.92 omnidirectional tint), `dr3d:emissive-color` (§20.83), and `dr3d:diffuse-color` (§20.80). `dr3d:shininess` (`percent`, §20.90) controls glossiness, and `dr3d:shadow` (`visible` | `hidden`, §20.89) toggles 3D cast shadows.

For extruded and rotated solids:

- `dr3d:depth` (`length`, §20.79) sets extrusion depth; `dr3d:back-scale` (`percent`, §20.75) scales the rear profile.
- `dr3d:close-back` (§20.77) and `dr3d:close-front` (§20.78) are booleans controlling cap generation on closed outlines only.
- `dr3d:end-angle` (`angle`, §20.84) sweeps rotation objects (default `360deg` full turn). Angles under `360deg` stay open; angles above `360deg` wrap further and differ visually from `360deg` only when `dr3d:back-scale` is not `100%`.
- Runtime meshes read `dr3d:horizontal-segments` (§20.85) and `dr3d:vertical-segments` (§20.97) (`nonNegativeInteger`; typical viewers support 2–256), `dr3d:edge-rounding` (`percent`, §20.81), and `dr3d:edge-rounding-mode` (`correct` scales the inner outline linearly toward its centroid while keeping the original polygon outside; `attractive` shifts inner vertices along combined neighboring perpendiculars, §20.82).

## 3D culling, normals, and textures

- `dr3d:backface-culling` (`enabled` | `disabled`, §20.76) skips away-facing triangles when enabled.
- `dr3d:lighting-mode` (`standard` | `double-sided`, §20.86) is distinct from the boolean scene/chart flag in §19.99. `double-sided` renders whichever face turns toward the camera; `standard` restricts rendering to the side chosen by `dr3d:normals-direction` (`normal` for front faces, `inverse` for back faces, §20.87).
- `dr3d:normals-kind` (`object` | `flat` | `sphere`, §20.88) selects intrinsic, per-facet flat, or spherical normals.
- Texture attributes govern filtering (`dr3d:texture-filter`: `enabled` | `disabled`, §20.92), affected channel (`dr3d:texture-kind`: `luminance` | `intensity` | `color`, §20.93), compositing (`dr3d:texture-mode`: `replace` | `modulate` | `blend`, §20.94), and independent UV generation axes (`dr3d:texture-generation-mode-x` and `-y`: `object` | `parallel` | `sphere`, §20.95–§20.96).

## Text-box growth and stretching

All four booleans reside on `style:graphic-properties`. `draw:auto-grow-height` (§20.98) and `draw:auto-grow-width` (§20.99) apply solely to text boxes; when both appear, expand along the major writing-flow direction first (width for horizontal writing, height for vertical writing) and adjust the secondary axis afterward. `draw:fit-to-contour` (§20.129) stretches text to match the shape contour; `draw:fit-to-size` (§20.130) stretches text across the whole object extent.

## Page backgrounds and area fills

`draw:background-size` (`full` | `border`, §20.100) sits exclusively on `style:drawing-page-properties`, choosing full-page painting or clipping within page borders.

Shared across `style:drawing-page-properties` and `style:graphic-properties`:

- `draw:fill` (`none` | `solid` | `bitmap` | `gradient` | `hatch`, §20.118) selects interior paint; open shapes (such as paths without a closepath) never fill.
- `draw:fill-color` (`color`, §20.119) serves `solid` and `hatch` modes; `draw:fill-hatch-solid` (`boolean`, §20.122) switches hatch gaps between transparent (`false`) and `draw:fill-color` (`true`).
- `draw:fill-image-name` (§20.124), `draw:fill-hatch-name` (§20.121), and `draw:fill-gradient-name` (§20.120) are `styleNameRef` pointers active only for their matching `draw:fill` mode.
- `draw:gradient-step-count` (`nonNegativeInteger`, §20.137) picks band count: `0` auto-calculates from area and resolution, `1` and `2` are disallowed, and `3` or more fixes exact bands (values above `256` are permitted).
- `draw:fill-image-width` (§20.128) and `draw:fill-image-height` (§20.123) take `length` or `percent` and are ignored when `style:repeat` (§20.341) is `stretch`.
- `draw:fill-image-ref-point` (9-point grid: `top-left` through `bottom-right`, §20.125), `draw:fill-image-ref-point-x` (`percent`, §20.126), and `draw:fill-image-ref-point-y` (`percent`, §20.127) apply only when `style:repeat` is `repeat`. Alignment runs first, followed by X/Y translation. Note that §20.127 describes Y offset percentage relative to image width.

## Caption callout leaders

On `style:graphic-properties`, `draw:caption-type` (§20.109) picks `angled-connector-line`, `angled-line`, or `straight-line`. `draw:caption-angle-type` (`fixed` | `free`, §20.103) gates `draw:caption-angle` (`angle`, §20.102). `draw:caption-escape-direction` (`horizontal` | `vertical` | `auto`, §20.105) picks departure axis, `draw:caption-escape` (`length` | `percent`, §20.104) measures the attachment point from the text box top-left corner, and `draw:caption-gap` (`distance`, §20.107) sets clearance before the line starts. `draw:caption-fit-line-length` (`boolean`, §20.106) gates `draw:caption-line-length` (`length`, §20.108, active only when `false`).

## Raster color and tone filters

- `draw:blue` (§20.101) and `draw:green` (§20.136) (`signedZeroToHundredPercent`) pair with `draw:red` (§20.156) as non-destructive white-balance offsets: percentages map linearly across `[-2^bits, +2^bits]` for channel depth `bits` (e.g., `±50%` shifts an 8-bit channel by `±128`) and clamp to `[0, max]`.
- `draw:color-inversion` (`boolean`, §20.110) flips each 8-bit RGB byte via `255 - c`.
- `draw:color-mode` (`standard` | `greyscale` | `mono` | `watermark`, §20.111) switches output palette mode.
- `draw:contrast` (`percent`, §20.112), `draw:gamma` (`percent`, §20.135), `draw:luminance` (`signedZeroToHundredPercent`, §20.142), and `draw:image-opacity` (`zeroToHundredPercent`, §20.140) tune raster tone and opacity.

## Embedded aspect, floating frames, connectors, guides, and markers

- `draw:draw-aspect` (`content` | `thumbnail` | `icon` | `print-view`, §20.114) selects embedded-object presentation.
- Four floating-frame properties apply only in automatic styles: `draw:frame-display-border` (`boolean`, §20.131), `draw:frame-display-scrollbar` (`boolean`, §20.133), `draw:frame-margin-horizontal` (`nonNegativePixelLength`, §20.132), and `draw:frame-margin-vertical` (`nonNegativePixelLength`, §20.134).
- `draw:end-line-spacing-horizontal` (§20.116) and `draw:end-line-spacing-vertical` (§20.117) (`distance`) extend the exit segment at a connector's target shape, act as absolute lengths on line connectors, and are ignored on other connector types.
- Measure/dimension keys control baseline-to-line offset (`draw:line-distance`, `distance`, §20.141), reference-point-to-witness gap (`draw:guide-distance`, `distance`, §20.138, adjusted per side with `draw:end-guide` `length` §20.115 or `draw:start-guide` §20.164), witness overhang (`draw:guide-overhang`, `length`, §20.139), precision (`draw:decimal-places`, `nonNegativeInteger`, §20.113), and label placement (`draw:measure-align`: `automatic` | `left-outside` | `inside` | `right-outside`, §20.149).
- Stroke markers reference `<draw:marker>` (§16.42.8) via `draw:marker-start` (§20.146) and `draw:marker-end` (§20.143) (`styleNameRef`), scale proportionally to `draw:marker-start-width` (§20.148) and `draw:marker-end-width` (§20.145) (`length`), and pin either the top-edge midpoint (`false`) or bounding-box center (`true`) via `draw:marker-start-center` (§20.147) and `draw:marker-end-center` (§20.144, explicit default `false`).

## Viewer checklist

- Route `draw:background-size` only from `style:drawing-page-properties`, the 12 fill/band keys from either container, and the remaining 63 keys from `style:graphic-properties`.
- Skip `dr3d:close-back`, `dr3d:close-front`, and `draw:fill` interiors on open geometry.
- Separate enum `dr3d:lighting-mode` (§20.86) from boolean §19.99, and ignore `dr3d:normals-direction` under `double-sided`.
- Treat `dr3d:end-angle` above `360deg` as distinct from `360deg` only when `dr3d:back-scale` differs from `100%`.
- Grow text boxes along the major writing direction before the cross axis when both auto-grow flags are enabled.
- Treat `draw:gradient-step-count="0"` as automatic, reject `1` and `2`, and allow integers `>= 3` including above `256`.
- Ignore fill-image size overrides under `stretch`, and apply reference-point alignment before X/Y offsets only under `repeat` (noting §20.127 references image width for Y).
- Gate `draw:caption-angle` on `fixed` and `draw:caption-line-length` on `draw:caption-fit-line-length="false"`.
- Apply white-balance shifts linearly across `±2^bits` with clamping, and restrict floating-frame chrome and pixel margins to automatic styles.
- Scale `<draw:marker>` paths keeping aspect ratio to `draw:marker-*-width`, anchoring top-edge midpoint when `draw:marker-*-center` is `false`.
