---
id: "dml/oi29500-diagram-layout-colors"
title: "DrawingML diagram layout, data model, and color transforms: MS-OI29500 notes (Part 1 §21.4)"
format: "Office Open XML DrawingML diagrams (layout algorithms, forEach walks, connections, points, color transforms, style labels, and ST_ParameterId defaults)"
elements: ["adj","extLst","forEach","param","sampData","clrData","styleData","shape","cxn","prSet","pt","spPr","t","colorsDef","fillClrLst","effectClrLst","linClrLst","txEffectClrLst","txFillClrLst","txLinClrLst","sp3d","styleLbl","ST_AnimOneStr","ST_AxisType","ST_ParameterId","ST_SecondaryChildAlignment","ST_SecondaryLinearDirection"]
facts: ["dml.oi29500DiagramLayoutColors.adjIdxAndRotationVal","dml.oi29500DiagramLayoutColors.extLstRequiresChild","dml.oi29500DiagramLayoutColors.forEachWalkAndName","dml.oi29500DiagramLayoutColors.paramValOptional","dml.oi29500DiagramLayoutColors.useDefReadsStyleData","dml.oi29500DiagramLayoutColors.shapeLkTxEntryIgnored","dml.oi29500DiagramLayoutColors.cxnSingleParentAndRequiredIds","dml.oi29500DiagramLayoutColors.prSetRequiredNames","dml.oi29500DiagramLayoutColors.ptCxnIdForTransitionPoints","dml.oi29500DiagramLayoutColors.diagramSpPrGrpFillInvisible","dml.oi29500DiagramLayoutColors.diagramTextBodyAllowsRuns","dml.oi29500DiagramLayoutColors.colorsDefMinVer","dml.oi29500DiagramLayoutColors.fillClrLstPresentationFills","dml.oi29500DiagramLayoutColors.hueDirIgnoredOnColorLists","dml.oi29500DiagramLayoutColors.linClrLstPresentationLines","dml.oi29500DiagramLayoutColors.sp3dIgnoredOnPresetStyleLbl","dml.oi29500DiagramLayoutColors.styleLblNameMapsLayoutNodes","dml.oi29500DiagramLayoutColors.animOneStrHasNoDefault","dml.oi29500DiagramLayoutColors.axisTypeReferencedByAxisTypes","dml.oi29500DiagramLayoutColors.parameterIdLayoutGeometryDefaults","dml.oi29500DiagramLayoutColors.parameterIdConnectorSpacingDefaults","dml.oi29500DiagramLayoutColors.parameterIdTextPyramidDefaults","dml.oi29500DiagramLayoutColors.secondaryAlignAndLinearDirScope"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# DrawingML diagram layout, data, and colors

**What a viewer does with it:** walk layout forEach patterns the way Office does, enforce one parent per node, substitute ST_ParameterId defaults when param omits val, paint color lists onto presentation shapes, and skip hueDir plus preset-matching sp3d.

## Layout nodes and iteration

adj/@idx picks a guide from the parent shape's avLst (the preset-geometry annex). When the handle is a rotator, adj/@val is an angle in degrees.

extLst on a diagram part must contain at least one child.

forEach/@name labels the walk, not a layout node. The element is a recipe for traversing the data model. axis, cnt, hideLastTrans, ptType, st, and step may each hold one token or a list; a list is a stack of walks, as if several forEach elements were nested.

param/@val is optional. When it is missing, fill it from the ST_ParameterId table using the type token.

shape/@lkTxEntry is ignored, so it does not freeze text editing.

## Data model: connections, points, properties

A node may have at most one parent: only one parOf or presParOf edge may target a given destId. destOrd is unused. parTransId and sibTransId are required when type is parOf and ignored otherwise. presId is required when type is presOf and ignored otherwise.

prSet always needs presAssocID. presName is required on the root presentation point.

pt/@cxnId is required when the point type is parTrans or sibTrans, and ignored for other types.

sampData, clrData, and styleData all interpret useDef as "load the styleData model", not the clrData model.

On a diagram shape, spPr/grpFill paints nothing, even if the enclosing group has a fill.

The t element on a point may contain more than one paragraph and may contain runs.

## Color transforms and styles

colorsDef/@minVer must be the literal 12.0.

fillClrLst is a repeating fill palette for the diagram's presentation shapes. linClrLst is the matching stroke palette. hueDir is ignored on fill, line, effect, and text color lists.

styleLbl/@name keys the label to layout nodes. If that label already matches a built-in preset in every other respect, skip the nested sp3d properties.

## Simple types

ST_AnimOneStr has no Office fallback; do not invent `one`. ST_AxisType is an item of ST_AxisTypes, not a self-reference. ST_SecondaryChildAlignment and ST_SecondaryLinearDirection are extra alignment and direction inputs for a layout algorithm, not limited to both-hanging hierarchy.

Omitted ST_ParameterId values (used when param has a type but no val):

- Layout and geometry: alignTx true; ar 0; autoTxRot upr; chAlign l; chDir horz; ctrShpMap none; flowDir row; grDir tL; hierAlign tCtrCh; horzAlign ctr; linDir fromL; nodeHorzAlign ctr; nodeVertAlign mid; off off; rotPath none; secChAlign none; secLinDir none; spanAng 360 (range -360 to 360); stAng 0; stElem node; vertAlign mid.
- Connectors and spacing: begSty noArr; bendPt def; bkPtFixedVal 2 (1 to 32766); bkpt endCnv; connRout stra; contDir sameDir; dim 2D; endSty arr; fallback 1D; lnSpAfChP 15; lnSpAfParP 35; lnSpCh 90; lnSpPar 90; rtShortDist true. String-typed begPts, dstNode, endPts, and srcNode have no fallback.
- Text and pyramid: parTxLTRAlign and parTxRTLAlign ctr; pyraAcctPos bef; pyraAcctTxMar step; shpTxLTRAlignCh l; shpTxRTLAlignCh r; stBulletLvl 2 (1 or 2); txAnchorHorz and txAnchorHorzCh none; txAnchorVert mid; txAnchorVertCh t; txBlDir horz; txDir fromT. String-typed pyramid node names have no fallback.

## Viewer checklist

- Expand list-valued forEach attributes into nested walks; key the walk by name.
- Enforce one parent per destId; require the trans and pres ids that match the connection type.
- Substitute param val from the ST_ParameterId tables above.
- Paint fillClrLst and linClrLst onto presentation shapes; ignore hueDir.
- Skip lkTxEntry, skip grpFill inheritance, skip sp3d on a preset-matching styleLbl.
- Allow rich text in t; require colorsDef minVer 12.0.
