---
id: "vml/oi29500-core-shapes"
title: "VML core shapes and paths: MS-OI29500 notes (Part 4 §19.1)"
format: "Office Open XML VML (v: namespace primitives, formulas, fill, stroke, text hosts, and ST_* deviations)"
elements: ["v:arc","v:background","v:curve","v:f","v:fill","v:formulas","v:group","v:h","v:handles","v:image","v:imagedata","v:line","v:oval","v:path","v:polyline","v:rect","v:roundrect","v:shadow","v:shape","v:shapetype","v:stroke","v:textbox","v:textpath","ST_Ext","ST_FillMethod","ST_FillType","ST_ShadowType"]
facts: ["vml.oi29500CoreShapes.vmlUnitLimits","vml.oi29500CoreShapes.arcStylePositioning","vml.oi29500CoreShapes.arcAnchorAndWrap","vml.oi29500CoreShapes.arcElementIdentity","vml.oi29500CoreShapes.documentBackground","vml.oi29500CoreShapes.curveBezierDefaults","vml.oi29500CoreShapes.formulaEvalExtras","vml.oi29500CoreShapes.vFillOfficeRules","vml.oi29500CoreShapes.formulasAndHandlesCaps","vml.oi29500CoreShapes.groupContainerLimits","vml.oi29500CoreShapes.pictureElements","vml.oi29500CoreShapes.linePolylinePresets","vml.oi29500CoreShapes.pathGeometryOffice","vml.oi29500CoreShapes.shadowRendering","vml.oi29500CoreShapes.shapeTemplateMetadata","vml.oi29500CoreShapes.strokeOfficeLimits","vml.oi29500CoreShapes.textboxHostMarkup","vml.oi29500CoreShapes.textpathTypography","vml.oi29500CoreShapes.vmlEnumDeviations"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# VML core shapes (Part 4 §19.1)

**What a viewer does with it:** honor Office unit ceilings, preset shape ids, formula and handle caps, path editing verbs, and style subsets that differ from the base ECMA VML definitions.

## Units, arcs, and backgrounds

VML quantities respect Office min/max tables per unit, including EMU. Arc and shape styles use lowercase angle attributes, spaced flip tokens, required offsets when unanchored, 9 pt wrap defaults, and selective z-index preservation. wrapcoords lists are space-delimited in a 21600 box; hrpct scales against printable page width. Arcs stay at o:spt 19 with coords trimmed unless connectors or handles need them, and arc text does not survive round-trip. Background targetscreensize always saves as 800×600; the closed-path flag is fill, not filled.

## Curves, formulas, fill, and groups

Curves default control points to the origin, require o:spt 0, and ignore extra positioning properties. Formula mod uses P2 in the radical; lineDrawn inspects the stroke chain. v:fill allows one child, enforces type-specific child requirements, flips origin axes, and accepts fractional sizes with a trailing f. At most 128 formulas and four handles are kept; handle switch and inversion flags are cleared on save. Groups cannot host styling or text children.

## Pictures, primitives, paths, and effects

Images use o:spt 75 with bilevel thresholding; imagedata defaults detectmouseclick true and picks relid or Id per host. Lines, polylines, ovals, rects, and roundrects each lock to fixed o:spt values and shared coord preservation rules. Path pen angles use 1/65536 degrees; textboxrect selection follows layout-flow tables; only one path is kept. Shadows normalize disallowed types, treat blank on as enabled, and cap matrix entries. Shape gfxdata uses DrawingML persistence packing; strokes cap weight in EMU and remap hyperlink attributes into src on save.

## Text hosts and simple types

Excel may store HTML inside v:textbox with a reduced style whitelist; inset honoring differs between Word and Excel. Textpath defaults center alignment, tracking spacing mode, and parent-box sizing. ST_Ext splits View-only Office chrome from Edit-only metadata; gradient defaults to linear sigma; pattern fills tile imagery; extra shadow enums include drawingRelative and shapeRelative.

## Viewer checklist

- Clamp units and arc positioning to Office tables and required offsets.
- Enforce preset o:spt codes, formula/handle caps, and single fill, path, stroke, shadow, textbox, and textpath children.
- Parse wrapcoords, hrpct, path edit verbs, and textboxrect pick rules.
- Apply bilevel, shadow, stroke, and fill typing exactly as Office.
- Respect ST_Ext View versus Edit on upcoming o: extension elements.