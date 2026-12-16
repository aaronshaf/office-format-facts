---
id: "dml/chartex-and-picture-3d-effects"
title: "ChartEx layouts, DrawingML scene3d/sp3d, and picture colour/alpha filters"
format: "ooxml"
elements: ["cx:chartSpace","cx:series","cx:waterfall","cx:treemap","cx:sunburst","cx:boxWhisker","cx:binning","cx:regionMap","a:scene3d","a:camera","a:lightRig","a:sp3d","a:blip","a:duotone","a:lum","a:tint","a:hsl","a:alphaModFix"]
facts: ["dml.cx3d.chartSpaceAndFallback","dml.cx3d.seriesLayoutIds","dml.cx3d.waterfall","dml.cx3d.treemapAndSunburst","dml.cx3d.boxWhisker","dml.cx3d.histogramAndPareto","dml.cx3d.regionMap","dml.cx3d.scene3dCamera","dml.cx3d.lightRig","dml.cx3d.sp3d","dml.cx3d.blipColorEffects","dml.cx3d.lumBrightContrast","dml.cx3d.tintAndHsl","dml.cx3d.alphaModAndThresholds","dml.cx3d.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ChartEx layouts, DrawingML scene3d/sp3d, and picture colour/alpha filters

**What a viewer does with it:** render `cx:chartSpace` from `chartExN.xml` when the Choice branch is understood, otherwise paint the Fallback snapshot; apply ChartEx layout engines; then shade `a:scene3d` / `a:sp3d` and filter `a:blip` colour and alpha.

## ChartEx packaging and series layouts

Modern charts live in `xl/charts/chartExN.xml` (`cx:chartSpace`; Word and PowerPoint use the same part under `word/charts` or `ppt/charts`). `mc:AlternateContent` puts the live `cx:chart` in `mc:Choice` and a picture or legacy shape in `mc:Fallback`.

`cx:series/@layoutId` selects the engine:

- `waterfall` — running-total columns
- `treemap` / `sunburst` — nested areas or rings
- `funnel` — tapered stages
- `boxWhisker` — quartile boxes
- `clusteredColumn` — side-by-side columns (histogram bins reuse this)
- `paretoLine` — sorted bars plus a cumulative line
- `regionMap` — choropleth geography

## Waterfall, hierarchy, box-whisker, bins, and maps

`cx:waterfall` `cx:layoutPr/cx:subtotals` lists 0-based indices that restart the running total. Connector lines bridge adjacent columns until a subtotal break.

`cx:treemap` and `cx:sunburst` read stacked `cx:cat` levels. `cx:parentLabelLayout` is `none` (no parent title), `banner` (strip), or `overlapping` (title over children).

`cx:boxWhisker` `@quartileMethod` is `inclusive` or `exclusive`. Booleans `@showMeanLine`, `@showMeanMarker`, `@showOutliers`, and `@showInnerPoints` toggle extras.

Histogram / Pareto binning (`cx:binning`) uses `@intervalClosed`, optional `@underflow` / `@overflow`, and exactly one of `cx:binSize` or `cx:binCount`. `paretoLine` sorts bins and overlays a cumulative series.

`cx:regionMap` `cx:geography` `@projectionType` is `mercator`, `miller`, `robinson`, or `albers`. `@viewedRegionType` crops the political level.

## Scene camera, lights, and shape 3-D

`a:scene3d` / `a:camera` `@prst` has **62** presets, plus `@fov` and `@zoom`. `a:rot` `@lat` / `@lon` / `@rev` use 1/60000 deg.

`a:lightRig` `@rig` has **27** presets. `@dir` is the eight compass points plus `t` / `b`. Optional `a:backdrop` is a shadow-catch plane.

`a:sp3d` takes `@z`, `@extrusionH`, `@contourW` (EMU), `@prstMaterial` (`legacyMatte` … `translucentPowder` and the later plastic/metal/powder set), `a:bevelT` / `a:bevelB` (**12** bevel presets, `@w` / `@h`), plus `a:extrusionClr` / `a:contourClr`.

## Picture colour and alpha filters

On `a:blip`: `a:duotone` (two-colour luminance map), `a:biLevel/@thresh`, `a:grayscl`, and `a:clrChange` (`a:clrFrom` → `a:clrTo` chroma key).

`a:lum` `@bright` / `@contrast` are signed 1/1000th percent. `a:tint/@amt` washes toward white/black. `a:hsl` takes `@hue` (1/60000 deg) plus `@sat` / `@lum`.

Opacity: `a:alphaModFix/@amt` (100000 = unchanged), `a:alphaBiLevel`, `a:alphaCeiling`, `a:alphaFloor`, `a:alphaInv`.

## Viewer checklist

- Prefer `cx:chart` in `mc:Choice` and use the Fallback picture when `layoutId` is unknown.
- Honor waterfall subtotal indices, treemap/sunburst `parentLabelLayout`, and boxWhisker `quartileMethod`.
- Bin histogram/pareto with exactly one of `binSize` or `binCount`, plus optional underflow/overflow.
- Aim `a:scene3d` with 62 camera presets and 1/60000 deg `lat`/`lon`/`rev`; light with 27 rigs and 8+2 `dir` tokens.
- Apply `a:sp3d` bevel/extrusion and `a:blip` colour/alpha filters before compositing the picture.
