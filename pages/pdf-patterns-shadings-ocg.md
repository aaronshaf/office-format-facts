---
id: "pdf/patterns-shadings-ocg"
title: "PDF tiling and shading patterns, functions, form XObjects, and optional content"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["PatternType","PaintType","TilingType","BBox","XStep","YStep","Matrix","Resources","ShadingType","ColorSpace","Background","AntiAlias","Function","FunctionType","Domain","Range","Size","BitsPerSample","Encode","Decode","C0","C1","N","Bounds","Subtype","Form","Group","Ref","OCProperties","OCGs","D","BaseState","ON","OFF","Order","RBGroups","AS","Usage","Print","View","Export","Zoom","OCMD","VE","P","BDC","Properties"]
facts: ["pdf.pattern.tilingTypeAndPaint","pdf.pattern.tilingCellGeometry","pdf.pattern.uncoloredColourSupply","pdf.pattern.shadingPatternType2","pdf.pattern.shadingTypes","pdf.pattern.shadingCommonKeys","pdf.pattern.functionTypes","pdf.pattern.formXObject","pdf.ocg.ocPropertiesStructure","pdf.ocg.defaultConfigBaseState","pdf.ocg.usageCategories","pdf.ocg.membershipPolicies","pdf.ocg.bdcMarkedContent"]
tests: ["corpus/pdf/d06-colors-transparency.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF tiling and shading patterns, functions, form XObjects, and optional content

**What a viewer does with it:** paint areas with a pattern, either a repeated tile or a gradient-like shading, compute the colour of that paint from a function, reuse reusable content through form XObjects, and decide which optional content groups are visible in the current configuration. These pieces connect: a shading's colour comes from a function, a form can carry a transparency group, and a marked-content block can be hidden by a group.

## Tiling patterns

A tiling pattern has `PatternType 1`. Its `PaintType` decides whether the cell sets its own colour (`1`, coloured) or only draws shapes that take the colour of whatever the page selected (`2`, uncoloured). An uncoloured cell's content must not set a colour. The colour comes from the base colour space of the `Pattern` colour space at the moment the pattern is selected, so one tile can be reused in several inks.

`TilingType` trades quality for speed. Type `1` keeps spacing constant and may distort cells slightly to hide seams, type `2` draws cells at their exact size, and type `3` keeps spacing constant and tiles faster, allowing distortion. The cell is clipped to `BBox` in pattern space. `XStep` and `YStep` give the spacing between cell origins and may be negative. `Matrix` maps pattern space to page space, and `Resources` supplies fonts and images the cell needs.

## Shading patterns and shading types

A shading pattern has `PatternType 2` and wraps a shading dictionary or stream. The paint area comes from whatever path or clip the page uses with the pattern, not from the shading itself.

There are seven shading types. Type 1 is a function-based two-dimensional shading. Types 2 and 3 are axial and radial gradients. Types 4 and 5 are Gouraud-shaded triangle meshes in free and lattice form. Types 6 and 7 are Coons and tensor-product patch meshes with twelve and sixteen control points per patch. Every shading names a `ColorSpace`. Types 1 to 3 require a `Function`, and mesh types may use per-vertex colour instead. Mesh shadings cost more as vertex count rises, so a viewer may budget them.

## Functions

There are four function types. Type `0` is sampled, reading a stream of samples with `Size`, `BitsPerSample`, `Encode`, and `Decode`. Type `2` is exponential interpolation between `C0` and `C1` with exponent `N`. Type `3` stitches sub-functions together using `Bounds` and `Encode`. Type `4` is a PostScript calculator function written as a restricted operator stream. All functions require `Domain`. `Range` is required for types `0` and `4`, and when it is present the output is clipped to it. A sampled function whose stream is shorter than its `Size` implies reads past the end of its data.

## Form XObjects and transparency groups

A form XObject has `Subtype /Form`, a required `BBox` that clips it in form space, an optional `Matrix` (identity when absent), and its own `Resources`. A form may carry a `Group` dictionary with `S /Transparency`, and optional flags for isolated (`I`) and knockout (`K`) compositing. A grouped form is composited as one unit, so those flags change how its children blend with the page underneath. `Ref` ties a form to an external page for reference XObjects.

## Optional content

The catalog's `OCProperties` lists every optional content group in `OCGs` and holds a default configuration `D`. A configuration's `BaseState` is `ON` (the default), `OFF`, or `Unchanged`, and it sets the state of every group that is not named in its `ON` or `OFF` arrays. `Unchanged` keeps the state the group already has. `Order` gives the layer-panel order, and `RBGroups` lists radio-button sets where at most one member is on. The auto-state array `AS` changes group states for a given event.

Each group has a `Usage` dictionary with purpose-specific entries. `Print` applies when printing, `View` when displaying, `Export` when exporting, and `Zoom` limits visibility to a magnification range. A viewer that ignores `Usage` can print layers that were meant to be hidden on screen.

An optional content membership dictionary (`OCMD`) combines groups through a policy `P`: `AnyOn` (the default), `AllOn`, `AnyOff`, or `AllOff`. A `VE` visibility expression of `/And`, `/Or`, and `/Not` over group references normatively overrides both `OCGs` and `P` whenever it is present.

In a content stream, a `BDC` operator tagged `/OC` names a group or membership dictionary through the `Properties` resource (or inline). When the referenced optional content is OFF, painting operations inside that marked sequence are suppressed, while graphics state and text state operators (including CTM, font, and text-matrix updates) still execute normally so subsequent content stays synchronized.

## Viewer checklist

- Use `PaintType` to decide whether a tile sets its own colour, and never let an uncoloured cell set one.
- Clip each tile to `BBox` and honour negative steps.
- Require `ColorSpace` on every shading, and check that function output count matches it.
- Clip function output to `Range` and reject calculator operators outside the allowed set.
- Build the layer panel from `OCGs`, apply `BaseState`, and respect `Usage` for print and export.
- Evaluate `VE` before `P`, and treat a missing group in an expression as absent.
