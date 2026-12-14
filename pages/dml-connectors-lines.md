---
id: "dml/connectors-lines"
title: "OOXML DrawingML Connectors, Line Strokes, Dashes, and Arrowheads"
format: "OOXML DrawingML"
elements: ["p:cxnSp","a:stCxn","a:endCxn","a:ln","a:prstDash","a:headEnd","a:tailEnd"]
facts: ["dml.connector.shape","dml.line.widthCap","dml.line.joins","dml.line.dashes","dml.line.arrows","dml.line.fillAndNoFill","dml.connector.presetCatalogAndGuides","dml.connector.connectionSites","dml.line.customDashStops","dml.line.penAlignmentAndCompound","dml.line.endWidthLengthAndFlip","dml.line.lnRefSchemeCascade","dml.connectorsLines.viewer"]
tests: ["corpus/pptx/p08-connectors-lines-arrows.pptx","corpus/pptx/alloy-dangling-connector.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML DrawingML Connectors, Line Strokes, Dashes, and Arrowheads

**What a viewer does with it:** resolve `a:stCxn`/`a:endCxn` against shape `cNvPr/@id` and connection sites (falling back to `a:xfrm` when dangling), apply `p:style/a:lnRef` + `a:ln` overrides, suppress `a:noFill` strokes, and draw dashes, joins, compound profiles, and local-endpoint markers.

## Connectors, presets, and connection sites

`p:cxnSp` (`p:nvCxnSpPr/p:cNvCxnSpPr`) binds `a:stCxn` and `a:endCxn` via `@id` (target shape `cNvPr/@id`, dangling case modeled in `corpus/pptx/alloy-dangling-connector.pptx`) and 0-based `@idx` (indexing the target preset's connection sites or `a:custGeom/a:cxnLst/a:cxn`, which pairs `@ang` in `1/60000` deg with `a:pos[@x, @y]`). When `a:stCxn` or `a:endCxn` is omitted or unresolved, anchor endpoints from the connector's own `a:xfrm` `off`/`ext` and `flipH`/`flipV` flags.

Connector `p:spPr/a:prstGeom/@prst` spans 10 presets: `line`, `straightConnector1`, `bentConnector2`..`5`, and `curvedConnector2`..`5`. On `bentConnector3`..`5` and `curvedConnector3`..`5`, `a:avLst/a:gd` guides (`adj1`, `adj2`, `adj3` in `1/100000`ths of extent) position intermediate orthogonal elbows or Bezier inflection points.

## Stroke properties, dashes, compound profiles, and line ends

- **Theme stroke cascade (`p:style/a:lnRef`):** `@idx = 0` disables theme stroke; `1..N` selects 1-based entry `N` inside `a:fmtScheme/a:lnStyleLst/a:ln`, substituting `a:lnRef`'s child color for `a:schemeClr/@val="phClr"`. Explicit `spPr/a:ln` attributes and child elements override individually; `a:ln/a:noFill` suppresses painting even when `@w` > 0.
- **Width, caps, alignment, compound, joins (`a:ln`):** `@w` is in EMUs (default `9525`, max `20116800`), `@cap` in `flat` (default), `rnd`, `sq`, `@algn` in `ctr` (straddles path) or `in` (insets inside closed contour), and `@cmpd` in `sng` (default), `dbl`, `thickThin`, `thinThick`, or `tri`. `EG_LineJoinProperties` selects at most one of `a:round`, `a:bevel`, or `a:miter[@lim]` (`@lim` in `1/1000`ths of a percent).
- **Dashes (`EG_LineDashProperties`):** chooses either `a:prstDash/@val` (11 presets: `solid`, `sysDot`, `sysDash`, `dash`, `dashDot`, `lgDash`, `lgDashDot`, `lgDashDotDot`, `sysDashDot`, `sysDashDotDot`, `dot`, defaulting to `solid`) or `a:custDash/a:ds[@d, @sp]` (ordered mark/gap stops in `1/1000`th of a percent of `a:ln/@w`, so `100000` = `1×` stroke width).
- **Arrowheads (`a:headEnd`, `a:tailEnd`):** `@type` in `none` (default), `triangle`, `stealth`, `diamond`, `oval`, `arrow`; `@w` and `@len` in `sm`, `med` (default), `lg`. `a:headEnd` decorates local `(0,0)` and `a:tailEnd` decorates local `(ext.cx, ext.cy)` *before* `a:xfrm` `@flipH`, `@flipV`, and `@rot`.

## Viewer checklist

- Clamp `a:ln/@w` to `20116800` EMU (omitted -> `9525` EMU), evaluate `p:style/a:lnRef`, and suppress `a:noFill` strokes.
- Validate `a:stCxn/@id` / `a:endCxn/@id` against slide shapes before routing, falling back to connector `a:xfrm` when dangling.
- Decorate local `(0,0)` / `(ext.cx, ext.cy)` with `headEnd`/`tailEnd` prior to flips/rotation, and render preset/custom dashes in stroke-width-relative units.
