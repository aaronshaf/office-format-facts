---
id: "dml/smartart-diagram-extensions"
title: "SmartArt diagram extensions: layout parts, recolor flags, auto bullets, and list styles (MS-ODRAWXML §2.9, §2.10, §2.28, §2.32)"
format: "ooxml"
elements: ["cNvPr","recolorImg","dataModelExt","drawing","spTree","sp","grpSp","nvGrpSpPr","nvSpPr","modelId","txXfrm","style","autoBuNodeInfoLst","autoBuNodeInfo","buPr","lstStyle","spPr"]
facts: ["dml.dgmExt.namespaces","dml.dgmExt.dgm14DataModelPointNv","dml.dgmExt.dgm14RecolorImg","dml.dgmExt.dgm14BooleanDefault","dml.dgmExt.dspDataModelExt","dml.dgmExt.dspDrawingRoot","dml.dgmExt.dspGroupShapeTree","dml.dgmExt.dspShapeBody","dml.dgmExt.dspModelIdBinding","dml.dgmExt.dgm1611AutoBulletList","dml.dgmExt.dgm1611NumberDiagramInfo","dml.dgmExt.dgm1611DiagramAutoBullet","dml.dgmExt.dgm1612LstStyle","dml.dgmExt.dgm1612LstStylePrecedence","dml.dgmExt.dgm1612ShapePropertiesExt","dml.dgmExt.layoutPartLinkage","dml.dgmExt.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SmartArt diagram extensions

**What a viewer does with it:** register the four diagram extension namespaces; link the data model to its cached layout part; bind laid-out shapes with `modelId`; honor diagram image recoloring; apply automatic numbering metadata; and merge per-level list styles into diagram text.

## Namespaces

`dml.dgmExt.namespaces` lists four diagram-related namespaces under `schemas.microsoft.com`.

| Prefix | Path | Role |
|---|---|---|
| dgm14 | office/drawing/2010/diagram | Data-model non-visual and recolor flags |
| dsp | office/drawing/2008/diagram | Diagram layout drawing part |
| dgm1611 | office/drawing/2016/11/diagram | Auto-number bullet rules |
| dgm1612 | office/drawing/2016/12/diagram | Text list style and shape format extensions |

Register all four and dispatch children by namespace.

## dgm14: data model hints

`dml.dgmExt.dgm14DataModelPointNv`: `dgm14:cNvPr` uses the core non-visual drawing properties type. It adds metadata on a data-model point without changing layout geometry.

`dml.dgmExt.dgm14RecolorImg`: `recolorImg` is a local boolean wrapper. When true, diagram pictures render as a two-tone treatment using the diagram color transform fill list. When false or absent, pictures keep their original colors.

`dml.dgmExt.dgm14BooleanDefault`: the local `CT_Boolean` defaults `val` to false when omitted. The element's presence alone does not enable recoloring.

## dsp: cached layout drawing

`dml.dgmExt.dspDataModelExt`: `dataModelExt` on the core data model carries `relId` (layout part id) and `minVer` (minimum host version). Follow `relId` for rendered geometry; respect `minVer` when choosing relayout versus cached output.

`dml.dgmExt.dspDrawingRoot`: the diagram layout part root is `drawing` with a single required `spTree` child representing the last successful layout.

`dml.dgmExt.dspGroupShapeTree`: each `CT_GroupShape` requires `nvGrpSpPr` and `grpSpPr`, then zero or more `sp` or nested `grpSp` children, with optional `extLst`. Treat the group as one transformable unit.

`dml.dgmExt.dspShapeBody`: `CT_Shape` requires `nvSpPr` and `spPr`, optional `style`, `txBody`, and `txXfrm`, plus optional `extLst`. Every shape must carry `modelId` linking back to a data-model node.

`dml.dgmExt.dspModelIdBinding`: `modelId` must stay stable across layout edits so text and properties remain aligned between model and drawing.

`dml.dgmExt.layoutPartLinkage`: pair the data model's `dataModelExt` pointer with the layout part `drawing/spTree` and index shapes by `modelId` when merging text.

## dgm1611: automatic diagram numbering

`dml.dgmExt.dgm1611AutoBulletList`: `autoBuNodeInfoLst` holds zero or more `autoBuNodeInfo` entries, each describing bullets for one transition level.

`dml.dgmExt.dgm1611NumberDiagramInfo`: each `autoBuNodeInfo` requires `buPr` plus attributes `lvl` (unsigned level) and `ptType` (`sibTrans` stores numbering on a sibling transition, `parTrans` on a parent transition).

`dml.dgmExt.dgm1611DiagramAutoBullet`: `buPr` chooses exactly one core text bullet child (`buNone`, `buAutoNum`, `buChar`, or `buBlip`). Optional `prefix` and `leadZeros` adjust autonumber display.

## dgm1612: diagram text styles

`dml.dgmExt.dgm1612LstStyle`: `dgm1612:lstStyle` reuses core `CT_TextListStyle` on diagram shapes, mapping levels 0–8 to node depth.

`dml.dgmExt.dgm1612LstStylePrecedence`: when paragraph properties conflict, prefer definitions closer to the text; within `lstStyle`, level properties beat default paragraph properties.

`dml.dgmExt.dgm1612ShapePropertiesExt`: `dgm1612:spPr` supplies an optional format overlay using core shape properties on diagram nodes.

## Viewer checklist

`dml.dgmExt.viewerChecklist` (inferred):

1. Register `dgm14`, `dsp`, `dgm1611`, and `dgm1612` and dispatch by namespace.
2. Follow `dataModelExt` `relId` into the layout part `drawing/spTree`.
3. Bind each `dsp:sp` to its data-model node through `modelId` before applying text or transforms.
4. Apply `recolorImg` only when true; default missing `val` to false.
5. Apply `autoBuNodeInfo` bullets using `lvl` and `ptType`.
6. Resolve `lstStyle` levels 0–8 for diagram text, letting nearer properties win conflicts.