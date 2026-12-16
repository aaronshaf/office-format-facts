---
id: "dml/locked-canvases-and-contentparts"
title: "DrawingML locked canvases (ECMA-376 §20.3) and Word 2010 contentPart embeds (MS-ODRAWXML §2.15)"
format: "ooxml"
elements: ["lockedCanvas","nvGrpSpPr","grpSpPr","sp","txSp","cxnSp","pic","graphicFrame","grpSp","graphicData","contentPart","nvContentPartPr","cNvPr","cNvContentPartPr","xfrm","bwMode","wgp","wpc"]
facts: ["dml.lckcnv.namespaces","dml.lckcnv.lockedCanvasElement","dml.lckcnv.gvmlGroupShapeModel","dml.lckcnv.nvGrpSpPr","dml.lckcnv.gvmlChildKinds","dml.lckcnv.graphicDataEmbed","dml.lckcnv.lockedSemantics","dml.lckcnv.vsEditableGroup","dml.lckcnv.w14ContentPartElement","dml.lckcnv.ctWordContentPart","dml.lckcnv.nvContentPartPr","dml.lckcnv.graphicDataW14Embed","dml.lckcnv.wgpHost","dml.lckcnv.wpcHost","dml.lckcnv.contentPartTransforms","dml.lckcnv.lockedCanvasHosts","dml.lckcnv.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# DrawingML locked canvases and Word contentPart embeds

**What a viewer does with it:** render `lockedCanvas` gvml group trees as read-only DrawingML artwork, and resolve `w14:contentPart` placeholders to foreign XML package parts for ink and other extensions.

## Locked canvas (`lockedCanvas` / CT_GvmlGroupShape)

`dml.lckcnv.namespaces`: register `purl.oclc.org/ooxml/drawingml/lockedCanvas` for `lockedCanvas` and `schemas.microsoft.com/office/word/2010/wordml` for `w14:contentPart`.

`dml.lckcnv.lockedCanvasElement`: `lockedCanvas` is a `CT_GvmlGroupShape` root for advanced drawings the host displays but does not author through normal UI.

`dml.lckcnv.gvmlGroupShapeModel`: required `nvGrpSpPr` and `grpSpPr`, then zero or more `txSp`, `sp`, `cxnSp`, `pic`, `graphicFrame`, or nested `grpSp`, with optional `extLst`.

`dml.lckcnv.nvGrpSpPr`: non-visual block requires `cNvPr` and `cNvGrpSpPr`.

`dml.lckcnv.gvmlChildKinds`: maps each gvml child element to its CT type for dispatch.

`dml.lckcnv.graphicDataEmbed`: `a:graphicData` with the locked-canvas namespace URI carries a single `lockedCanvas` payload inside Word, Excel, or PowerPoint drawings.

`dml.lckcnv.lockedSemantics`: treat the subtree as view-only; disable interactive reshape while preserving stored geometry.

`dml.lckcnv.vsEditableGroup`: structure matches editable `a:grpSp`, but namespace and graphicData uri mark the canvas as non-authorable.

`dml.lckcnv.lockedCanvasHosts`: locked canvases are first-class embeds in WordprocessingML, SpreadsheetML, and PresentationML drawing trees.

## Word 2010 `contentPart` (MS-ODRAWXML §2.15)

`dml.lckcnv.w14ContentPartElement`: `w14:contentPart` references arbitrary XML parts under graphicData, `wpg:wgp`, or `wpc:wpc`.

`dml.lckcnv.ctWordContentPart`: optional `nvContentPartPr` and `xfrm`, optional `extLst`, required `r:id`, optional `bwMode`.

`dml.lckcnv.nvContentPartPr`: optional `cNvPr` plus optional `cNvContentPartPr` for ink metadata.

`dml.lckcnv.graphicDataW14Embed`: graphicData uri in the wordml namespace hosts `w14:contentPart` (for example ink) inside `w:drawing` anchors.

`dml.lckcnv.wgpHost` and `dml.lckcnv.wpcHost`: groups and canvases may include `w14:contentPart` among their drawable children.

`dml.lckcnv.contentPartTransforms`: apply `xfrm` and display-only `bwMode` on the wrapper; decode payload semantics from the part reached by `r:id`.

## Viewer checklist

`dml.lckcnv.viewerChecklist` (inferred):

1. Register locked-canvas and w14 wordml namespaces.
2. Parse `lockedCanvas` with gvml group rules and keep the subtree read-only.
3. Route gvml children through core DrawingML readers.
4. Resolve `w14:contentPart/@r:id` before rendering foreign XML (ink, etc.).
5. Accept `w14:contentPart` under graphicData, `wpg:wgp`, and `wpc:wpc`.
6. Do not treat locked canvases as editable `a:grpSp` groups.