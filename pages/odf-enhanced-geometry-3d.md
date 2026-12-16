---
id: "odf/enhanced-geometry-3d"
title: "ODF enhanced geometry, custom shapes, and 3D scenes"
format: "odf"
elements: ["draw:custom-shape","draw:enhanced-geometry","draw:equation","draw:handle","draw:enhanced-path","dr3d:scene","dr3d:light","dr3d:cube","dr3d:sphere","dr3d:extrude","dr3d:rotate","chart:plot-area","chart:regression-curve","chart:error-indicator"]
facts: ["odf.geom3d.customShapeAndEnhancedGeometry","odf.geom3d.modifiersAndHandles","odf.geom3d.equationsAndIdentifiers","odf.geom3d.enhancedPathCommands","odf.geom3d.textAreasAndGluePoints","odf.geom3d.customShapeExtrusion","odf.geom3d.sceneCameraAndProjection","odf.geom3d.sceneLightingModel","odf.geom3d.primitivesCubeSphere","odf.geom3d.extrudeAndRotateSolids","odf.geom3d.materialAndTextureProps","odf.geom3d.chartThreeDimPlotArea","odf.geom3d.chartRegressionAndErrorBars","odf.geom3d.ooxmlPresetInterchangeLoss","odf.geom3d.viewerChecklist","odf.geom3d.equationLogDimensions","odf.geom3d.viewBoxNonUniformAndZeroFallback"]
tests: ["corpus/odp/custom-shape-equations-3d.odp", "corpus/pptx/custom-shape-equations-3d.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# ODF enhanced geometry, custom shapes, and 3D scenes

**What a viewer does with it:** default omitted `@svg:viewBox` to `0 0 21600 21600`, run `<draw:equation>` top-to-bottom, expand `@draw:enhanced-path` (including `F`/`S`/`N`), place text and glue from `@draw:text-areas` / `@draw:glue-points`, and either shade `<dr3d:scene>` / `@draw:extrusion-*` or fall back to a 2D projection.

## Custom shape container and enhanced path

`<draw:custom-shape>` wraps optional `<text:p>` labels and a `<draw:enhanced-geometry>` child. That child carries `@draw:type` (preset token such as `rectangle`, `ellipse`, `right-arrow`, or `non-primitive`), `@svg:viewBox` (`minX minY width height`; default `0 0 21600 21600`), `@draw:mirror-horizontal` / `@draw:mirror-vertical`, `@draw:modifiers`, and `@draw:enhanced-path`. Viewers map `svg:viewBox` non-uniformly onto the frame box (`preserveAspectRatio="none"`), stretching X and Y independently into `svg:width` / `svg:height`. When `svg:viewBox` is omitted or degenerate (such as `0 0 0 0` emitted by Google Slides on `ooxml-rect`, OASIS OFFICE-3824), viewers fall back to the `21600` coordinate space stretched to the frame.

`@draw:modifiers` is a whitespace-separated numeric list referenced as `$0`, `$1`, … . Child `<draw:handle>` elements expose those adjusts through `@draw:handle-position`, Cartesian `@draw:handle-range-x-minimum`/`maximum` and `@draw:handle-range-y-minimum`/`maximum`, polar `@draw:handle-polar`, and `@draw:handle-switched` (swap x/y ranges when height exceeds width).

`<draw:equation>` binds `@draw:name` to `@draw:formula`. Paths, handles, and later formulas cite results as `?name`. Built-in identifiers are `left`, `top`, `right`, `bottom`, `width`, `height`, `xstretch`, `ystretch`, `hasstroke`, `hasfill`, `logwidth`, `logheight`, and `pi`. Here `logwidth` and `logheight` denote the shape's logical width and height (frame width/height in `1/100 mm` in ODF 1.3/1.4 versus `svg:viewBox` units in ODF 1.2)—never base-10 `log10`. Functions include `abs`, `sqrt`, `sin`, `cos`, `tan`, `atan2`, `min`, `max`, and `if`. Equations evaluate sequentially before path or handle resolution.

`@draw:enhanced-path` commands: `M` `L` `C` `Q` `Z` plus subpath flags `F` (no fill), `S` (no stroke), `N` (end subpath without closing). Arc/ellipse letters are `A` `B` (counter-clockwise), `W` `V` (clockwise), `T` `U` (degree start/end angles), `X` `Y` (quadrants), and ODF 1.2/1.3 `G` `H`.

`@draw:text-areas` lists one or two `left top right bottom` quads inscribed in the viewBox; `@draw:text-rotate-angle` rotates that text in degrees. `@draw:glue-points` adds connector anchors; `@draw:glue-point-type` is `none`, `segments`, or `rectangle`.

## Shape extrusion versus 3D scenes

When `@draw:extrusion` is true, the 2D outline becomes a shallow solid using `@draw:extrusion-depth`, `@draw:extrusion-rotation-angle` (`x y` degrees), `@draw:extrusion-viewpoint`, `@draw:extrusion-projection-mode` (`parallel` | `perspective`), and surface knobs `@draw:extrusion-diffusion` / `specularity` / `shininess` / `metal`.

True 3D lives under `<dr3d:scene>`: camera `@dr3d:vrp` / `@dr3d:vpn` / `@dr3d:vup`, `@dr3d:projection` (`parallel` vs `perspective`), `@dr3d:distance`, `@dr3d:focal-length`, `@dr3d:shadow-slant`, and `@dr3d:shade-mode` (`flat`, `phong`, `gouraud`, `draft`). Child `<dr3d:light>` entries combine `@dr3d:diffuse-color`, unit `@dr3d:direction`, `@dr3d:enabled`, and `@dr3d:specular` with scene `@dr3d:ambient-color` and `@dr3d:lighting-mode`.

Primitives: `<dr3d:cube>` (`@dr3d:min-edge` / `@dr3d:max-edge`), `<dr3d:sphere>` (`@dr3d:center` / `@dr3d:size`), plus `<dr3d:transform>` ops `translate`, `rotatex`/`rotatey`/`rotatez`, `scale`, `matrix`. `<dr3d:extrude>` sweeps `@svg:d` along Z (`@dr3d:depth`, `@dr3d:back-scale`); `<dr3d:rotate>` lathes `@svg:d` around Y (`@dr3d:end-angle`, `@dr3d:horizontal-segments`, `@dr3d:vertical-segments`). Graphic-properties add `@dr3d:edge-rounding`, `@dr3d:normals-kind` (`object` | `flat` | `sphere`), `@dr3d:normals-direction`, `@dr3d:texture-generation-mode-x`/`y`, `@dr3d:texture-kind`, `@dr3d:texture-mode`, `@dr3d:emissive-color`, `@dr3d:specular-color`, `@dr3d:shininess`, and `@dr3d:backface-culling`.

## 3D charts, trend lines, and OOXML interchange

`chart:three-dimensional="true"` draws the plot as a scene. `@chart:deep` stacks series on Z, `@chart:right-angled-axes` squares the axis corners, and `<chart:floor>` / `<chart:wall>` build the stage. `<chart:plot-area>` inherits `<dr3d:scene>` camera and light attributes.

`<chart:regression-curve>` `@chart:regression-type` is `none`, `linear`, `logarithmic`, `exponential`, `power`, plus ODF 1.3 `polynomial` (`@chart:regression-max-degree`) and `moving-average` (`@chart:regression-period`, `@chart:regression-extrapolate-forward`/`backward`). `<chart:error-indicator>` uses `@chart:error-category` with `@chart:error-percentage` or `@chart:error-lower-limit` / `@chart:error-upper-limit`.

DrawingML `a:prstGeom` / `a:custGeom` uses 1/60000-degree angles, EMU extents, 1/100000 `a:avLst` guides, and prefix `a:gd` operators (`val`, `*/`, `+-`, `sin`, `cos`). ODF enhanced geometry uses the 21600 viewBox, degree angles, `$N` modifiers, and infix `?name` equations, so guides, arcs, and handles need a converter table.

## Viewer checklist

- Default omitted or degenerate (`0 0 0 0`) `svg:viewBox` to `0 0 21600 21600` and stretch non-uniformly into `svg:width` / `svg:height`.
- Evaluate `<draw:equation>` in document order before path points or handle positions, resolving `logwidth`/`logheight` as logical frame dimensions rather than `log10`.
- Honor `F` (no fill), `S` (no stroke), and `N` (end subpath) while tessellating `M`/`L`/`C`/`Q`/`Z` and arc letters.
- Without WebGL or a 3D pipeline, project `<dr3d:scene>` and `@draw:extrusion-*` back to the 2D enhanced outline.
