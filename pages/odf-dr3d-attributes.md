---
id: "odf/dr3d-attributes"
title: "ODF dr3d attributes (ODF 1.4 Part 3 §19.92–§19.110)"
format: "ODF 1.4 Schema"
elements: ["dr3d:scene","dr3d:light","dr3d:cube","dr3d:sphere","dr3d:extrude","dr3d:rotate","chart:plot-area","draw:enhanced-geometry"]
facts: ["odf.dr3dAttributes.hostMap","odf.dr3dAttributes.ambientColor","odf.dr3dAttributes.cameraFrustum","odf.dr3dAttributes.viewingVolume","odf.dr3dAttributes.projectionAndShadeMode","odf.dr3dAttributes.lightingMode","odf.dr3dAttributes.lightEmission","odf.dr3dAttributes.cubeExtents","odf.dr3dAttributes.sphereExtents","odf.dr3dAttributes.transformList","odf.dr3dAttributes.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF dr3d attributes

**What a viewer does with it:** dispatch each `dr3d:*` attribute by host, build the camera from `vrp`/`vpn`/`vup` plus distance and focal-length, shade with ambient plus enabled lights, tessellate cubes and spheres, and compose `dr3d:transform` in listed order; fall back to a 2D projection when no 3D pipeline is available.

## Concepts

Part 3 §19.92–§19.110 is the general-attribute catalog for 3D scenes. Axes are right-handed. Scenes nest; only the outermost `dr3d:scene` reads `svg:x`, `svg:y`, `svg:width`, and `svg:height` as the 2D viewport that the projection is stretched into. `chart:plot-area` reuses the same camera and lighting bag so a 3D chart can be treated as a scene.

Vector values (`vector3D`) are parenthesized float triples `(x y z)`. Treat a triple as unit-length when it is a normal.

## Hosts

| Host | Attributes from this catalog |
|------|------------------------------|
| `dr3d:scene`, `chart:plot-area` | `ambient-color`, `distance`, `focal-length`, `lighting-mode`, `projection`, `shade-mode`, `shadow-slant`, `transform`, `vpn`, `vrp`, `vup` |
| `dr3d:light` | `diffuse-color`, `direction`, `enabled`, `specular` |
| `dr3d:cube` | `min-edge`, `max-edge`, `transform` |
| `dr3d:sphere` | `center`, `size`, `transform` |
| `dr3d:extrude`, `dr3d:rotate` | `transform` only |
| `draw:enhanced-geometry` | `projection`, `shade-mode` |

`dr3d:light` is a child of `dr3d:scene` or `chart:plot-area` and has no children. Cubes and spheres are children of `dr3d:scene` and have no children.

## Camera, projection, and shading

- `dr3d:vrp` — origin of the view volume.
- `dr3d:vpn` — axis aimed at the projected content.
- `dr3d:vup` — which way is up inside that volume. The three vectors together bound the frustum.
- `dr3d:distance` — length from the virtual camera to the subject.
- `dr3d:focal-length` — length of that virtual camera's lens.
- `dr3d:shadow-slant` — angle that pitches the scene relative to a paper-like plane receiving the drop shadow.
- `dr3d:projection` — `parallel` (orthographic: projection center infinitely far) or `perspective` (finite offset). On `draw:enhanced-geometry` the omitted default is `parallel`.
- `dr3d:shade-mode` — `draft` (unlit wireframe), `flat` (one normal per facet), `gouraud` (blend colors at edge normals), or `phong` (blend the normals across each facet). On `draw:enhanced-geometry` the omitted default is `flat`.

## Lighting

- `dr3d:ambient-color` — color tint for omnidirectional fill lighting of the whole scene; grouped with diffuse, emissive, and specular slots as the four channels that paint a 3D material.
- `dr3d:lighting-mode` — boolean on `dr3d:scene` and `chart:plot-area`. `true` applies lighting; `false` skips it. This is not the graphic-properties lighting-mode on individual 3D objects (§20.86).
- `dr3d:diffuse-color` — color of a light's emitted base hue.
- `dr3d:direction` — emission axis (`vector3D`; prefer a unit vector).
- `dr3d:enabled` — boolean; `false` means the light contributes nothing.
- `dr3d:specular` — boolean highlight flag; a consumer may honor it on the first light of a scene only.

A scene may list several lights; a consumer may cap the count at eight.

## Solids and transforms

- `dr3d:min-edge` / `dr3d:max-edge` — smallest and largest `x, y, z` of a cube.
- `dr3d:center` / `dr3d:size` — sphere midpoint and per-axis extent.
- `dr3d:transform` — string of whitespace-separated tokens, executed in listed order, on plot-area, cube, extrude, rotate, scene, and sphere:
  - `matrix(...)` — twelve floats as a homogeneous 4x4; last three numbers are translation; bottom row `0 0 0 1`.
  - `rotatex(angle)`, `rotatey(angle)`, `rotatez(angle)` — degrees about X, Y, or Z.
  - `scale(sx sy sz)`
  - `translate(tx ty tz)`

## Viewer checklist

- Parse camera, lighting, and projection attributes on `dr3d:scene` and `chart:plot-area` before drawing child solids.
- Ignore a `dr3d:light` whose `enabled` flag is false; cap lights if needed and apply specular at most on the first light.
- Build cubes from `min-edge`/`max-edge` and spheres from `center`/`size`, then apply the transform list in order.
- On `draw:enhanced-geometry`, default `projection` to `parallel` and `shade-mode` to `flat` when those attributes are omitted.
- Without a 3D pipeline, flatten the projected scene into the 2D viewport rather than inventing lighting.
