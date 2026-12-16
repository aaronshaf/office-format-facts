---
id: "dml/chart-drawings"
title: "Chart DrawingML user shapes (cdr): normalized anchors over a chart box"
format: "ooxml"
elements: ["c:userShapes","cdr:relSizeAnchor","cdr:absSizeAnchor","cdr:from","cdr:to","cdr:x","cdr:y","cdr:ext","cdr:sp","cdr:grpSp","cdr:graphicFrame","cdr:cxnSp","cdr:pic","cdr:nvSpPr","cdr:cNvPr","cdr:spPr","cdr:xfrm","cdr:txBody","cdr:blipFill"]
facts: ["dml.cdr.packagingAndRoot","dml.cdr.anchorChoice","dml.cdr.markerCoordinateSpace","dml.cdr.absSizeExtent","dml.cdr.objectPayloadChoice","dml.cdr.nonVisualContainers","dml.cdr.cNvPrAndTypeLocks","dml.cdr.shapeObjectAttributes","dml.cdr.visualChildrenAndXfrm","dml.cdr.chartBoxMapping","dml.cdr.relVsAbsResize","dml.cdr.zOrderOverChart","dml.cdr.coordinateValidation","dml.cdr.connectorRouting","dml.cdr.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Chart drawings / user shapes (`cdr`)

**What a viewer does with it:** if `c:chartSpace/c:userShapes/@r:id` is present, load the Chart Drawing part, lay out the parent chart rectangle first, map each normalized marker through that box, then composite the payloads on top of the chart in document order.

## Packaging and root

Optional `c:chartSpace/c:userShapes` (`CT_RelId`) on the Chart part points at a Chart Drawing part (`application/vnd.openxmlformats-officedocument.drawingml.chartshapes+xml`, Internal `chartUserShapes` relationship, at most one per chart). The part root is `c:userShapes` wrapping `cdr` anchors. Missing `c:userShapes` means the chart has no overlay drawings. These overlays are a sibling part, not children of `c:plotArea`.

`c:userShapes` repeats a choice of `cdr:relSizeAnchor` or `cdr:absSizeAnchor`. There is no `xdr:clientData` child.

- **`cdr:relSizeAnchor`:** `from` then `to` then payload. Both corners live in the chart's unit square, so the overlay scales with the chart on both axes.
- **`cdr:absSizeAnchor`:** `from` then `cdr:ext` then payload. Only the origin is normalized; `@cx`/`@cy` are EMU (`ST_PositiveCoordinate` `0..27273042316900`). Element prose that treats `ext` as a second relative corner is a copy of the relative-anchor wording; the schema is size, not a point.

## Normalized coordinates

`cdr:from` / `cdr:to` are `CT_Marker`: required `cdr:x` then `cdr:y`, each `ST_MarkerCoordinate` (double in the closed interval `0.0`..`1.0`).

- `x = 0` sits on the origin-x side of the laid-out `c:chartSpace` rectangle; `x = 1` sits on the far-x side.
- `y = 0` sits on the origin-y (top) side; `y = 1` sits on the far-y (bottom) side.
- Pixel/EMU mapping: `(chartLeft + x * chartWidth, chartTop + y * chartHeight)`.
- These are not worksheet indices and not EMUs.

Values outside `[0, 1]` are schema-illegal. A tolerant viewer clamps rather than dropping the whole part. If `from` exceeds `to` on a `relSizeAnchor`, treat the box as empty (do not mirror). An `absSize` extent that overflows the chart box may be clipped to that box.

## Payloads, non-visual metadata, and attributes

Exactly one of `cdr:sp`, `cdr:grpSp`, `cdr:graphicFrame`, `cdr:cxnSp`, `cdr:pic` (no `contentPart`). Groups nest those five. `cdr:cxnSp` names endpoints via `a:stCxn` / `a:endCxn` (`@id` = target `cNvPr/@id`, `@idx` = connection site); the polyline is not stored and may be re-routed after the shapes are placed.

Non-visual wrappers (`cdr:nvSpPr`, `nvGrpSpPr`, `nvGraphicFramePr`, `nvCxnSpPr`, `nvPicPr`) each hold `cdr:cNvPr` plus a type-specific `cNv*Pr`. `cNvPr` carries `@id`, `@name`, `@descr`, `@title`, and `@hidden` (omitted = shown). `cNvSpPr/@txBox` marks a dedicated text box. `cNvPicPr/@preferRelativeResize` defaults to `true`. Lock children are editor-only.

On `cdr:sp`: `@macro`, `@textlink` (cell or first cell of a range feeding visible text; Excel requires `txBody` or the part fails to load), `@fLocksText` (XSD default `true`, but the element prose says omitted means false, and Excel ignores the flag on chart drawings), `@fPublished` (schema default `false`). `pic` / `cxnSp` / `graphicFrame` carry `macro` and `fPublished`; `pic/@macro` defaults to `""`.

Visual sequence: `sp` is `nvSpPr`, required `spPr`, optional `style` and `txBody`. Pictures require `blipFill`. Frames require `cdr:xfrm` (`@rot`, `@flipH`, `@flipV`) then `a:graphic`. Child `spPr` wins over conflicting `grpSpPr`.

## Layout, resize, and stacking

Lay out the parent chart first. `relSizeAnchor` width/height are `(to - from)` times the chart size, so anisotropic chart scaling stretches the overlay. `absSizeAnchor` keeps a constant EMU size while its origin rides the chart box, which can gap or overflow under non-uniform scale. Both modes travel with the chart because `from` is inside that box.

User shapes paint **above** plot, axes, legend, and title. Later `EG_Anchor` siblings paint over earlier ones. Hidden objects skip paint but keep their z-order slot.

## Viewer checklist

- Load the Chart Drawing part only when `c:userShapes/@r:id` is present.
- Map markers through the finished chart rectangle; size `relSize` from both markers and `absSize` from `from` plus EMU `ext`.
- Paint after the chart, in document order, skipping `cNvPr/@hidden`.
- Dispatch `sp` / `grpSp` / `graphicFrame` / `cxnSp` / `pic`; resolve `textlink` into `txBody`.
