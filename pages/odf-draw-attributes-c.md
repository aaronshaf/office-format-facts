---
id: "odf/draw-attributes-c"
title: "ODF draw attributes C (ODF 1.4 Part 3 §19.170–§19.231)"
format: "ODF 1.4 Schema"
elements: ["draw:equation","draw:enhanced-geometry","draw:handle","draw:glue-point","draw:layer","draw:page","draw:regular-polygon","draw:circle","draw:ellipse","draw:polygon","draw:polyline","draw:connector","draw:gradient","draw:hatch","draw:opacity","draw:stroke-dash","draw:image","draw:param"]
facts: ["odf.drawAttributesC.hostMap","odf.drawAttributesC.formulaAndModifiers","odf.drawAttributesC.enhancedGlueAndStretch","odf.drawAttributesC.handleConstraints","odf.drawAttributesC.identifiersNamesAndLayers","odf.drawAttributesC.primitivesPointsAndSharpness","odf.drawAttributesC.connectorsAndStartStops","odf.drawAttributesC.paintStylesAndStyleRefs","odf.drawAttributesC.customShapeTextAndPath","odf.drawAttributesC.transformsAndStacking","odf.drawAttributesC.mediaFramesAndRuntimeParams","odf.drawAttributesC.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF draw attributes (filter-name–z-index)

**What a viewer does with it:** dispatch each `draw:*` attribute in this slice by host element—custom-shape equations and modifiers, enhanced-geometry glue points and stretch anchors, handle mirroring and movement bounds, identifiers and layer locking, primitive sweeps and star sharpness, connector routing and gradient/opacity starts, paint styles and family-scoped style references, text areas and text paths, affine transforms and paint order, plus embedded media, frame, and runtime parameter metadata.

## Concepts

Part 3 §19.170–§19.231 finishes the `draw:*` attribute block in the schema. Several names—including `draw:id`, `draw:name`, `draw:style`, `draw:style-name`, and `draw:type`—change datatype, allowed enumeration, or target style family depending on the enclosing element, so viewers resolve element context before interpreting values or cross-references.

## Equations, formulas, and modifiers

- `draw:modifiers` on `draw:enhanced-geometry` — optional space-separated signed integers or floating-point numbers (`.` decimal, optional `e`/`E` exponent), addressed by zero-based `$<integer>` tokens.
- `draw:formula` on `draw:equation` — arithmetic expression supporting `+`, `-`, `*`, `/`, unary negation, parentheses, signed numbers, `$<integer>` modifier lookups, and `?<name>` references to sibling `draw:equation` entries matched by `draw:name` (names contain no space or tab).
- **Identifiers:** `pi` (constant π); `svg:viewBox` metrics (`width`, `height`, `left`, `right`, `top`, `bottom`); logical sizes in 1/100 mm (`logwidth`, `logheight`); stretch points (`xstretch`, `ystretch`); and style presence flags (`hasfill`, `hasstroke` as `1` or `0`).
- **Functions:** unary `abs(n)` and `sqrt(n)`, radian-based trig `cos(n)`, `sin(n)`, `tan(n)`, and `atan(n)`, binary `atan2(y,x)`, `max(x,y)`, and `min(x,y)`, plus conditional `if(c,x,y)` returning `x` only when `c > 0` and `y` otherwise.

## Enhanced geometry glue points, mirroring, and stretchpoints

On `draw:enhanced-geometry`:

- `draw:glue-points` — space-separated `(x, y)` pairs accepting numbers, `$<integer>`, or `?<name>` tokens.
- `draw:glue-point-type` — `none` (default, removes default glue points too), `rectangle` (four side midpoints), or `segments` (`draw:enhanced-path` vertices); ignored whenever `draw:glue-points` is populated.
- `draw:glue-point-leaving-directions` — comma-separated departure angles aligned positionally with `draw:glue-points`.
- `draw:mirror-horizontal` and `draw:mirror-vertical` — booleans (default `false`) flipping custom geometry across the horizontal or vertical axis.
- `draw:path-stretchpoint-x` and `draw:path-stretchpoint-y` — doubles slicing the path at `x` (when `svg:viewBox` x/y ratio is below shape width/height ratio) or at `y` (when above), shifting the right or bottom piece to the outer border at its original aspect ratio.

## Handle mirroring, switching, and movement ranges

On `draw:handle`:

- **Mirroring and axis switch:** `draw:handle-mirror-horizontal` (default `false`) mirrors the **y** position; `draw:handle-mirror-vertical` (default `false`) mirrors the **x** position; `draw:handle-switched` (default `false`) swaps handle directions whenever shape height exceeds shape width.
- **Legacy placement:** `draw:handle-position` (deprecated) pairs two tokens (number, `$<integer>`, `?<name>`, or one of the 12 non-`pi` constants) as `(x, y)`, or as `(angle, radius)` when `draw:handle-polar` (deprecated, holding polar center `(cx, cy)`) is set.
- **Range bounds:** `draw:handle-range-x-minimum`, `draw:handle-range-x-maximum`, `draw:handle-range-y-minimum`, and `draw:handle-range-y-maximum` apply to Cartesian handles; setting `draw:handle-polar` disables them in favor of `draw:handle-radius-range-minimum` and `draw:handle-radius-range-maximum`.

## Identifiers, names, layers, and shape targets

- `draw:id` — non-negative integer on `draw:glue-point` (`0`–`3` reserved for the four default object points ordered clockwise from the upper-left corner), or deprecated `NCName` on shapes, groups, frames, pages, thumbnails, 3D objects, and annotations (must match `xml:id` when co-present, and consumers ignore `draw:id` whenever `xml:id` exists).
- `draw:name` — `styleName` on fill images, gradients, hatches, markers, opacity definitions, stroke dashes, and `svg:linearGradient`/`svg:radialGradient` (SVG gradients resolve only through `draw:fill-gradient-name`, never `draw:opacity-name`, and combining them is unspecified); unique document-wide string on `draw:page` (synthesizable if omitted); plain string on shapes, groups, 3D objects, layers, equations, and `draw:param` (deprecated on `office:annotation` in favor of `office:name`).
- `draw:layer` and `draw:protected` — assigns shapes, 3D objects, and annotations to a named layer, and locks that layer's members against edits when `draw:protected="true"` (default `false`).
- `draw:shape-id` — `IDREF` naming the target shape on presentation show, hide, dim, and play effect elements.

## Primitives, points, and star-polygon sharpness

- `draw:kind` and `draw:start-angle` on `draw:circle` and `draw:ellipse` — selects `full` (default), `section`, `cut`, or `arc`, with `draw:start-angle` active only for partial kinds.
- `draw:points` on `draw:polygon`, `draw:polyline`, `draw:contour-polygon`, and `draw:area-polygon` — whitespace-separated `x,y` pairs in `svg:viewBox` coordinates joined by straight lines.
- `draw:sharpness` on `draw:regular-polygon` — percentage active only when `draw:concave="true"`. It places `draw:corners` primary vertices evenly on the outer circle (top vertex primary for odd counts, secondary for even) and alternates inner vertices `T` along the arc-bisector ray `MR` at `MT = MR * (1 - s%)` (`0%` coincides circles, `100%` collapses to center `M`, negative and `>100%` values permitted), then scales the outline to `svg:width` by `svg:height`.

## Connector routing and gradient or opacity start stops

- `draw:start` on `draw:opacity` — opening alpha stop (`0%` transparent to `100%` opaque) blended to `draw:end`.
- `draw:start-color` and `draw:start-intensity` on `draw:gradient` — opening color stop and brightness multiplier (default `100%`).
- `draw:start-shape` and `draw:start-glue-point` on `draw:connector` — origin shape `IDREF` and glue-point `draw:id` (ignored when unattached).
- `draw:line-skew` on `draw:connector` — one to three whitespace-separated lengths offsetting interior segments of a `standard` connector from start to end (positive right, negative left relative to segment direction).
- `draw:type` — selects `standard` (default orthogonal routing avoiding connected boxes), `lines`, `line`, or `curve` on `draw:connector`; names `non-primitive` (default) or an engine-specific UI classification on `draw:enhanced-geometry` without altering geometry.

## Paint styles, hatch rotation, and style references

- `draw:style` — `linear`, `axial`, `radial`, `ellipsoid`, `square`, or `rectangular` (also written `rectangle` in prose) on `draw:gradient` and `draw:opacity`; `single`, `double`, or `triple` (adding 45° clockwise lines) on `draw:hatch`; `rect` or `round` dash caps on `draw:stroke-dash` when `svg:stroke-linecap` is absent.
- `draw:rotation` on `draw:hatch` — clockwise angle from `0` degrees at vertical.
- `draw:opacity` on `style:background-fill` and `style:background-image` — uniform fill opacity (`0%`–`100%`), disabling transparency gradients.
- `draw:style-name` — references `style:family="graphic"` on shapes, groups, frames, thumbnails, 3D objects, and annotations, or `style:family="drawing-page"` on `draw:page`, `presentation:notes`, `style:handout-master`, and `style:master-page`.
- `draw:text-style-name` and `draw:master-page-name` — reference a `paragraph` family style for shape text and a `style:master-page` for a `draw:page`, respectively.

## Custom-shape text areas and text paths

On `draw:enhanced-geometry`:

- `draw:text-areas` — one or two `(left top right bottom)` rectangles using numbers, `$<integer>`, or `?<name>` tokens; omitted uses the full shape box, and with two boxes vertical writing modes (`tb-rl`, `tb`) select the second box.
- `draw:text-path` (default `false`) and `draw:text-path-allowed` (default `false`) — toggle curved text-path rendering and UI editing permission.
- `draw:text-path-mode` — `normal` (default), `path`, or `shape`; `draw:text-path-same-letter-heights` (default `false`); `draw:text-path-scale` — `path` (default, by `draw:enhanced-path` length) or `shape` (by shape width).
- `draw:text-rotate-angle` — extra text rotation (default `0`) added onto the shape's `draw:transform` rotation.

## Affine transforms, paint stacking, and navigation order

- `draw:transform` — whitespace- and/or comma-separated list applied in order: `matrix(a b c d e f)` (column-major 3×2 homogeneous matrix with translation `(e, f)`), `rotate(angle)` (radians), `scale(sx [sy])` (`sy` defaults to `sx`), `skewX(angle)` and `skewY(angle)` (radians), and `translate(tx [ty])` (unit-bearing lengths; `ty` defaults to `0`).
- `draw:z-index` — non-negative integer ordering top-level shapes back to front (document order when absent); foreground `style:run-through` shapes should not use lower values than background shapes, and producers omit it inside `draw:g` and `dr3d:scene`.
- `draw:nav-order` on `draw:page` — `IDREFS` sequence listing every graphic outside `draw:g` in author focus order, treating each `draw:g` as a single entry.

## Media, frames, hotspots, thumbnails, and runtime parameters

- `draw:filter-name` (`draw:image`) and `draw:mime-type` (`draw:image`, `draw:plugin`) — implementation-dependent loader filter label and RFC media type.
- `draw:frame-name` (`draw:floating-frame`) and `draw:nohref="nohref"` (`draw:area-circle`, `draw:area-polygon`, `draw:area-rectangle`) — hyperlink target frame name and inactive image-map flag.
- `draw:notify-on-update-of-ranges` (`draw:object`), `draw:may-script` (default `false`) and `draw:object` (`draw:applet`), and `draw:value` (`draw:param`) — spreadsheet change triggers, legacy applet metadata, and runtime parameter values.
- `draw:page-number` (`draw:page-thumbnail`) and `draw:recreate-on-edit` (`draw:contour-path`, `draw:contour-polygon`) — previewed page index and automatic contour rebuild flag.

## Viewer checklist

- Evaluate `draw:formula` with radian trig, strict `c > 0` branching in `if(c,x,y)`, 1/100 mm `logwidth`/`logheight` units, and `$N` / `?name` substitutions.
- Let non-empty `draw:glue-points` override `draw:glue-point-type` and stretch custom paths at `draw:path-stretchpoint-x`/`y` only on matching `svg:viewBox` aspect mismatches.
- Flip handle y for `draw:handle-mirror-horizontal`, handle x for `draw:handle-mirror-vertical`, and switch from Cartesian x/y ranges to radius ranges when `draw:handle-polar` is set.
- Ignore deprecated shape `draw:id` whenever `xml:id` is present, reserve integer `draw:id` `0`–`3` on `draw:glue-point`, and never resolve SVG gradients via `draw:opacity-name`.
- Compute concave `draw:regular-polygon` inner star vertices via `MT = MR * (1 - sharpness)` before scaling to `svg:width` and `svg:height`.
- Scale `draw:start-color` by `draw:start-intensity`, ignore detached `draw:start-glue-point`, and apply `draw:line-skew` only to interior `standard` connector segments.
- Dispatch `draw:style-name` to `graphic` or `drawing-page` style families by host, measure hatch `draw:rotation` clockwise from vertical, and let `svg:stroke-linecap` override stroke-dash `draw:style`.
- Select the second `draw:text-areas` box for `tb-rl` or `tb` writing modes and add `draw:text-rotate-angle` onto the host shape's `draw:transform` rotation.
- Interpret `draw:transform` `rotate`/`skewX`/`skewY` angles in radians and `translate` offsets as lengths with units, then paint back to front by `draw:z-index`.
