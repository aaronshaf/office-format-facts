---
id: "vml/oi29500-office-extensions"
title: "VML Office extensions: MS-OI29500 notes (Part 4 §19.2)"
format: "Office Open XML VML Office namespace (o: strokes, callouts, diagram, extrusion, OLE, locks, and ST_* enums)"
elements: ["o:bottom","o:top","o:left","o:right","o:column","o:callout","o:clippath","o:colormenu","o:colormru","o:complex","o:diagram","o:extrusion","o:FieldCodes","o:fill","o:idmap","o:ink","o:LinkType","o:lock","o:LockedField","o:OLEObject","o:proxy","o:r","o:rel","o:shapedefaults","o:shapelayout","o:signatureline","o:skew","ST_BWMode","ST_CalloutDrop","ST_FillType","ST_OLELinkType"]
facts: ["vml.oi29500OfficeExtensions.textboxSideStrokes","vml.oi29500OfficeExtensions.calloutPresets","vml.oi29500OfficeExtensions.clippathSingleton","vml.oi29500OfficeExtensions.colormenuDefaults","vml.oi29500OfficeExtensions.colormruSingleton","vml.oi29500OfficeExtensions.complexCrossRefs","vml.oi29500OfficeExtensions.diagramResize","vml.oi29500OfficeExtensions.extrusionLimits","vml.oi29500OfficeExtensions.fieldCodesDefault","vml.oi29500OfficeExtensions.oFillSaveRewrite","vml.oi29500OfficeExtensions.idmapBlocks","vml.oi29500OfficeExtensions.inkPayload","vml.oi29500OfficeExtensions.oleLinkHelpers","vml.oi29500OfficeExtensions.lockCropping","vml.oi29500OfficeExtensions.oleObjectRequired","vml.oi29500OfficeExtensions.proxyAndRules","vml.oi29500OfficeExtensions.diagramRelationship","vml.oi29500OfficeExtensions.shapeDefaultsExtras","vml.oi29500OfficeExtensions.signatureAndSkew","vml.oi29500OfficeExtensions.officeStEnums"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# VML Office extensions (Part 4 §19.2)

**What a viewer does with it:** render o: namespace strokes, callouts, diagrams, extrusions, OLE metadata, and enum rewrites the way Word, Excel, and PowerPoint persist them.

## Text-box chrome and callouts

Side and interior border strokes appear only for unstoked o:spt 202 rectangles whose path closes on the 21600 preset square; weights default to 0.75 pt with ST_Fraction opacity. Callouts pick o:spt from accentbar and textborder flags, model the first path subpath, and default drop to user. clippath shares v:path grammar with a single instance per host. colormenu seeds default UI colors; colormru allows one list.

## Diagrams, extrusion, and fill extensions

o:complex is View-only with cross-reference-only notes. Diagram resize uses 65536-based dgmscalex, dgmscaley, and dgmbasetextscale factors plus optional constrainbounds. Extrusion enforces depth, facet, and rotation caps and ignores colormode. o:fill extension types collapse into parent v:fill/@type on save. idmap emits 1024-wide id block indices only when needed. ink stores ISF payloads with annotation t only.

## OLE, locks, proxies, and relationships

LinkType defaults to Bitmap for linked OLE; LockedField treats blank as true and t as false. OLEObject needs id, ObjectID, ProgID, and ShapeID or the object becomes a static image. lock cropping applies to pictures only. proxy and rules require ST_ObjIDRef targets with matching connector or callout presets. rel edges demand existing connector ids.

## Defaults, signature, skew, and enums

shapedefaults adds insetmode, allowoverlap packing, and optional imagedata. signatureline defaults issignatureline to false; skew matrices use fixed-point bounds. ST_BWMode drops hide and spells lightGrayScale; ST_CalloutDrop lists bottom, center, top, and user; pattern ST_FillType tiles imagery; ST_OLELinkType omits Jpeg and Png.

## Viewer checklist

- Gate text-box border strokes on o:spt 202 rectangular paths with stroke off.
- Build callouts from o:spt tables and first-subpath formulas.
- Resize diagrams with 65536 scalars; extrude within Office depth limits.
- Rewrite o:fill to v:fill on load; validate OLE identifiers and rel connectors.
- Apply Office enum spellings for BW mode, callout drop, and OLE preview types.