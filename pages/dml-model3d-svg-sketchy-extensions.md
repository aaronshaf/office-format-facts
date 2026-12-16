---
id: "dml/model3d-svg-sketchy-extensions"
title: "3D models, SVG blips, drawing animations, and sketchy shapes (MS-ODRAWXML §2.26, §2.31, §2.36–§2.38)"
format: "ooxml"
elements: ["svgBlip","am3d:model3d","camera","trans","raster","objViewport","winViewport","ambientLight","ptLight","spotLight","dirLight","unkLight","embedAnim","posterFrame","animPr","lineSketchStyleProps"]
facts: ["dml.modernExt.namespaces","dml.modernExt.svgBlipPackaging","dml.modernExt.model3dContainer","dml.modernExt.model3dRasterFallback","dml.modernExt.model3dCamera","dml.modernExt.model3dTransformOrder","dml.modernExt.model3dPositiveRatio","dml.modernExt.model3dViewportModes","dml.modernExt.model3dAmbientAndDirLight","dml.modernExt.model3dPointSpotUnknownLights","dml.modernExt.model3dEmbeddedAnim","dml.modernExt.model3dPosterFrame","dml.modernExt.animPrTimingAndLoop","dml.modernExt.animPrTrimAndReverse","dml.modernExt.sketchyLineStyleProps","dml.modernExt.sketchyLineTypes","dml.modernExt.sketchySeedDeterminism","dml.modernExt.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# 3D models, SVG blips, drawing animations, and sketchy shapes

**What a viewer does with it:** decode `svgBlip` from `a:blip/a:extLst` with PNG fallback; render `am3d:model3d` scenes (or their `raster` snapshot) using exact `preTrans -> scale -> rot -> postTrans` math, camera projection, viewport fitting, and lights; play or posterize `embedAnim` via `animPr`; and perturb `lineSketchStyleProps` deterministically from `ST_LineSketchSeed`.

## Namespaces

All five extension schemas sit under `schemas.microsoft.com` (`dml.modernExt.namespaces`):

| Extension area | Path under `schemas.microsoft.com` | Schema prefix |
|---|---|---|
| SVG blip (`§2.26`) | `office/drawing/2016/SVG/main` | none in table (commonly `asvg`) |
| 3D model (`§2.31`) | `office/drawing/2017/model3d` | `am3d` |
| 3D model animation (`§2.36`) | `office/drawing/2018/animation/model3d` | `a3danim` |
| Shared animation props (`§2.37`) | `office/drawing/2018/animation` | `aanim` |
| Sketchy shapes (`§2.38`) | `office/drawing/2018/sketchyshapes` | none in table |

## SVG blips (`svgBlip`)

`dml.modernExt.svgBlipPackaging`: `svgBlip` (`CT_SVGBlip`) sits inside `a:blip/a:extLst` and carries `a:AG_Blob` (`@r:embed` for a packaged SVG image part, `@r:link` for an external SVG). Producers also populate the parent `a:blip/@r:embed` with a PNG rasterization for older hosts. Viewers prefer the SVG part when supported and fall back to the parent PNG otherwise.

## 3D model container and raster snapshot

`dml.modernExt.model3dContainer`: `am3d:model3d` (`CT_Model3D`) references the binary 3D asset via `a:AG_Blob` (`@r:embed` or `@r:link`) and sequences `spPr`, `camera`, `trans`, optional `attrSrcUrl` (`@r:id` pointing to a source-URL part), optional `raster`, optional `extLst`, a mandatory choice of `objViewport` or `winViewport`, optional `ambientLight`, and zero or more `ptLight`, `spotLight`, `dirLight`, or `unkLight` children.

`dml.modernExt.model3dRasterFallback`: `raster` (`CT_Model3DRaster`) stores an optional `blip` (`a:CT_Blip`) alongside required `@rName` and `@rVer` strings identifying the renderer that baked the 2D snapshot. Viewers without a 3D engine paint `raster/blip`.

## Camera, transforms, and viewports

`dml.modernExt.model3dCamera`: `camera` defines `pos`, `up`, and `lookAt`, followed by either `orthographic` (child `sz` of `CT_PositiveRatio` giving one model unit relative to viewport height) or `perspective` (`@fov` in `(0, 180)` degrees vertical field of view).

`dml.modernExt.model3dTransformOrder`: `trans` carries optional `meterPerModelUnit` (`CT_PositiveRatio`) and composes model transforms strictly in order:

1. `preTrans` (`a:CT_Vector3D`, moves rotation pivot)
2. `scale` (`sx`, `sy`, `sz` ratios)
3. `rot` (`@ax`, `@ay`, `@az` Euler angles in `a:ST_Angle`, defaulting to `0`)
4. `postTrans` (`a:CT_Vector3D`, moves model origin)

`dml.modernExt.model3dPositiveRatio`: every `CT_PositiveRatio` uses required unsignedLong attributes `@n` (`>= 0`) and `@d` (`> 0`). Reject or guard `d == 0`.

`dml.modernExt.model3dViewportModes`:
- **`objViewport`** (default): requires `@viewportSz` (square viewport centered on `lookAt`); frame bounds and projection recompute when rotated so the visible scene always fits.
- **`winViewport`**: keeps the user-sized frame rectangle fixed; panning shifts `lookAt` to the model point at frame center and edges can clip the model.

## Scene lighting

- **`ambientLight`** (`dml.modernExt.model3dAmbientAndDirLight`): omni-directional `clr` + `illuminance` (`CT_PositiveRatio` in lux) + optional `@enabled` (default `true`).
- **`dirLight`**: `clr`, `illuminance` (lux), `pos` (visual cue only — ignored in shading math), `lookAt`, `@enabled` (default `true`), and required `@angularRad` (`ST_AngularRadius` in 1/60000 deg, range `[0, 5400000]` = `[0, 90]` deg; `0` gives crisp parallel shadows, larger values soften penumbrae).
- **`ptLight`** (`dml.modernExt.model3dPointSpotUnknownLights`): `clr`, `intensity` (Candela), `pos`, `@enabled`, and required `@rad` (EMU).
- **`spotLight`**: same as `ptLight` plus `lookAt` and required `@spotAng` (`a:ST_FOVAngle`).
- **`unkLight`**: empty placeholder for future light types; skip safely.

## 3D and general drawing animation

`dml.modernExt.model3dEmbeddedAnim` & `dml.modernExt.model3dPosterFrame`: `embedAnim` selects an embedded animation track by 0-based `@animId` (`ST_EmbeddedAnimationID`) and drives it with child `animPr`. When motion is disallowed or unavailable (printing, print preview), `posterFrame` renders the same `@animId` frozen at `@frame` (1/1000th percent from `0%` to `100%`, default `0`).

`dml.modernExt.animPrTimingAndLoop` & `dml.modernExt.animPrTrimAndReverse`: `animPr` (`CT_AnimationProperties`) requires `@length` and supports optional `@count` (`0` = static, integer loop count, or `"indefinite"`, default `1`), `@auto` (default `true`), `@offset` (default `"0"`), `@name` (label only), and `@st` / `@end` sequence trims (default `"0"`). When `@st` is later than `@end`, the enclosed segment plays backwards. `ST_UniversalTimeOffset` accepts units `h`, `min`, `s`, `ms`, `µs`, and `ns`, defaulting to `ms` when omitted.

## Sketchy shapes

`dml.modernExt.sketchyLineStyleProps` & `dml.modernExt.sketchyLineTypes`: `lineSketchStyleProps` holds optional `custGeom` or `prstGeom` (preserving the base shape geometry), optional `type`, optional `seed` element (and `@sd` attribute), and optional `extLst`. `type` selects at most one empty `CT_Empty` child: `lineSketchNone`, `lineSketchCurved`, `lineSketchFreehand`, or `lineSketchScribble`.

`dml.modernExt.sketchySeedDeterminism`: `ST_LineSketchSeed` (`unsignedInt`) guarantees that independent viewers generate the exact same perturbed hand-drawn path when Shape Type, Transform, Sketch Type, and Seed match.

## Viewer checklist

- Prefer `svgBlip` in `a:blip/a:extLst` and fall back to the parent PNG blip when SVG fails.
- Render `am3d:model3d` via `raster/blip` if 3D is unsupported; otherwise apply `preTrans -> scale -> rot -> postTrans` and honor `objViewport` vs `winViewport`.
- Validate `CT_PositiveRatio` (`d > 0`) and `dirLight/@angularRad` (`0..5400000`), ignoring `dirLight/pos` for shading.
- Drive `embedAnim` from `animPr` (`@length`, `@count`/`indefinite`, `@offset`, reverse when `@st > @end`) and sample `posterFrame` for static/print output.
- Perturb `lineSketchStyleProps` deterministically using `ST_LineSketchSeed` and `EG_LineSketchType`.
