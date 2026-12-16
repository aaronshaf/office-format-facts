---
id: "wml/drawing-shapes-groups-canvas"
title: "Word drawing shapes, groups, canvases, and anchors (MS-ODRAWXML §2.13, §2.16–§2.18)"
format: "ooxml"
elements: ["wsp","wgp","wpc","grpSp","graphicFrame","txbx","linkedTxbx","bodyPr","cNvPr","cNvSpPr","cNvCnPr","cNvGrpSpPr","grpSpPr","spPr","style","bg","whole","normalEastAsianFlow","pctPosHOffset","pctPosVOffset","positionH","positionV","sizeRelH","sizeRelV","pctWidth","pctHeight","anchorId","editId"]
facts: ["wml.drawExt.namespaces","wml.drawExt.wspElement","wml.drawExt.wspContentModel","wml.drawExt.wspNormalEastAsianFlow","wml.drawExt.txbxInfo","wml.drawExt.linkedTxbxInfo","wml.drawExt.textboxStoryOrdering","wml.drawExt.wgpContentModel","wml.drawExt.wgpPropertyPrecedence","wml.drawExt.graphicFrameInGroup","wml.drawExt.wpcContentModel","wml.drawExt.containmentMatrix","wml.drawExt.wp14PctOffsets","wml.drawExt.wp14SizeRelContainers","wml.drawExt.wp14SizeRelFromEnums","wml.drawExt.wp14EditIdType","wml.drawExt.wp14EditIdRule","wml.drawExt.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Word drawing shapes, groups, canvases, and anchors

**What a viewer does with it:** route `wsp`, `wgp`, `wpc`, and `wp14` payloads by namespace; build a tree of canvases, groups, and leaf shapes; chain linked text boxes by story; place anchored objects with percentage offsets and relative sizes; and keep edit identifiers unless the object was changed.

## Namespaces

`wml.drawExt.namespaces` registers four 2010-era Word drawing namespaces. Each sits under the schemas.microsoft.com host.

| Prefix | Path under schemas.microsoft.com | Covers |
|---|---|---|
| wps | office/word/2010/wordprocessingShape | Shapes (`wsp`) |
| wpg | office/word/2010/wordprocessingGroup | Groups (`wgp`) |
| wpc | office/word/2010/wordprocessingCanvas | Canvases (`wpc`) |
| wp14 | office/word/2010/wordprocessingDrawing | Position offsets, relative sizes, edit identifiers |

Dispatch extension payloads inside `w:drawing` by these namespaces so the right parser runs.

## Shapes (`wsp`)

`wml.drawExt.wspElement`: a `wsp` (CT_WordprocessingShape) is a self-contained shape with its own geometry, fill, and text. It can be a member of a group or canvas, or it can be the direct payload of a `graphicData` element. Draw it directly in the second case.

`wml.drawExt.wspContentModel`: children appear in this fixed order.

1. `cNvPr` (optional)
2. Exactly one of `cNvSpPr` or `cNvCnPr`
3. `spPr` (required)
4. `style` (optional)
5. `extLst` (optional)
6. At most one of `txbx` or `linkedTxbx`
7. `bodyPr` (required)

A shape without `spPr` or `bodyPr` is malformed. A `cNvCnPr` marks the shape as a connector line, not a plain shape. `cNvPr` must be absent when the shape sits directly in `graphicData`, and present otherwise.

`wml.drawExt.wspNormalEastAsianFlow`: `normalEastAsianFlow` is a boolean that defaults to false. When it is true, ignore the `vert` attribute on `bodyPr` and lay out text in the top-to-bottom, right-to-left flow.

## Text boxes (`txbx`, `linkedTxbx`)

`wml.drawExt.txbxInfo`: the head shape of a story carries `txbx` (CT_TextboxInfo). Its optional `id` is an unsigned short with a default of 0. Read paragraphs from `w12:txbxContent`, or from `wne:txbxContent` under strict conformance, whichever is present. The `id` must be unique across the document for each `txbx` instance.

`wml.drawExt.linkedTxbxInfo`: a `linkedTxbx` (CT_LinkedTextboxInformation) requires `id` and `seq`. `id` names the story the shape joins. `seq` is greater than zero and is unique among shapes that share the same `id`. The element holds no text of its own. Chain the shapes in ascending `seq` order so overflow text flows from one frame to the next.

`wml.drawExt.textboxStoryOrdering`: the first shape in a story holds `txbx` and no `linkedTxbx`. Every later shape in that story holds `linkedTxbx` and no `txbx`. A shape never holds both. Find the head by its `txbx`, then resolve each linked shape to it. A linked shape with no matching head should render as an empty frame.

## Groups (`wgp`)

`wml.drawExt.wgpContentModel`: a `wgp` (CT_WordprocessingGroup) holds these children in order.

1. `cNvPr` (optional outside `graphicData`, forbidden directly inside it)
2. `cNvGrpSpPr` (required)
3. `grpSpPr` (required)
4. Zero or more of `wsp`, nested `grpSp`, `graphicFrame`, `pic:pic`, or `w14:contentPart`
5. `extLst` (optional)

Build the group transform from `grpSpPr`. Draw children in document order. Recurse into nested `grpSp` elements with the same rules.

`wml.drawExt.wgpPropertyPrecedence`: `grpSpPr` holds properties shared by every member. When a member sets a conflicting value, the member's value wins. Resolve each child's fill, line, and effect from the child first, and use `grpSpPr` only for values the child leaves unset.

`wml.drawExt.graphicFrameInGroup`: a `graphicFrame` inside a group holds `cNvPr`, `cNvFrPr`, `xfrm`, and `a:graphic`, all required, plus optional `extLst`. Treat it as a placement wrapper for an embedded object such as a chart or table. Its `xfrm` positions the object inside the parent.

## Canvases (`wpc`)

`wml.drawExt.wpcContentModel`: a `wpc` holds an optional `bg` (background fill), an optional `whole` (outline and reflection for the whole canvas), zero or more of `wsp`, `pic:pic`, `w14:contentPart`, `wpg:wgp`, or `graphicFrame`, and an optional `extLst`. Paint the background first. Apply the whole-canvas outline and reflection to the composed content. Then draw children in order, clipped to the canvas bounds.

## Nesting rules

`wml.drawExt.containmentMatrix`: the allowed tree is as follows.

- A canvas accepts `wsp`, `pic`, `contentPart`, `wgp`, and `graphicFrame`.
- A group accepts `wsp`, a nested `grpSp`, `graphicFrame`, `pic`, and `contentPart`.
- A `wsp` takes no drawing children. It is a leaf and may hold text through `txbx` or `linkedTxbx`.
- A canvas is never a child of a group or a shape.

Build the tree with canvases at the top, groups below them, and leaves at the bottom. Reject any other nesting as unsupported rather than guessing.

## Anchor position and size (`wp14`)

`wml.drawExt.wp14PctOffsets`: `pctPosHOffset` is a child of `positionH`, and `pctPosVOffset` is a child of `positionV`. Both use ST_Percentage. Resolve the offset against the relative-to frame. Do not read it as an absolute distance.

`wml.drawExt.wp14SizeRelContainers`: `sizeRelH` and `sizeRelV` are optional children of an anchor. If neither is present, the object keeps its absolute size.

- `sizeRelH` holds `pctWidth` (required, ST_PositivePercentage) and a required `relativeFrom` attribute (ST_SizeRelFromH).
- `sizeRelV` holds `pctHeight` (required, ST_PositivePercentage) and a required `relativeFrom` attribute (ST_SizeRelFromV).

Compute width from `pctWidth` and height from `pctHeight`, each against the named reference region. Fall back to the absolute extent when the element is missing.

`wml.drawExt.wp14SizeRelFromEnums`: the horizontal tokens are margin, page, leftMargin, rightMargin, insideMargin, and outsideMargin. The vertical tokens are margin, page, topMargin, bottomMargin, insideMargin, and outsideMargin. Map each token to its page region using the enum for that axis.

## Edit identifiers

`wml.drawExt.wp14EditIdType`: ST_EditId is a hexBinary value of four octets, written as eight hex digits. Valid values are greater than 0 and less than 0x80000000. The optional `anchorId` attribute names the element it is applied to. The optional `editId` attribute appears on anchor or inline elements. Treat zero, or any value with the top bit set, as invalid.

`wml.drawExt.wp14EditIdRule`: `editId` marks whether an object changed relative to another copy of the document. Editing only the text inside a nested `txbxContent` does not count as a change. Any other edit requires the application to either change the `editId` value or remove the attribute.

## Viewer checklist

`wml.drawExt.viewerChecklist` (inferred from the facts above):

1. Dispatch `wps`, `wpg`, `wpc`, and `wp14` payloads by the four schemas.microsoft.com namespaces listed in the namespace table.
2. For `wsp`, enforce the `cNvPr` presence rule and the `cNvSpPr` or `cNvCnPr` choice. Then check the order of `spPr`, `style`, `txbx` or `linkedTxbx`, and `bodyPr`.
3. Chain text boxes by story id. The head holds `txbx`. Later shapes hold `linkedTxbx` with increasing `seq`. Apply `normalEastAsianFlow` only as the override described for `wsp`.
4. Compose `wgp` children with `grpSpPr` as the shared base, and let each child override it. Recurse into nested `grpSp`.
5. In a canvas, paint `bg` first, apply `whole` outline and reflection, then draw `wsp`, `pic`, `contentPart`, `wgp`, and `graphicFrame` children in order.
6. Resolve anchor `sizeRelH` and `sizeRelV`, and `positionH` and `positionV` percentage offsets, against the `relativeFrom` region. Fall back to absolute geometry when they are absent.
7. Validate `editId` and `anchorId` as ST_EditId values in the open interval (0, 0x80000000). Preserve them unless the object was edited.
