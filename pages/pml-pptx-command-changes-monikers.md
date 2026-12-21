---
id: "pml/pptx-command-changes-monikers"
title: "PresentationML command namespace: change records and monikers (MS-PPTX §2.12)"
format: "OOXML PresentationML (MS-PPTX)"
elements: ["chgInfo", "cmAuthorMkLst", "cmMkLst", "docMkLst", "sldBaseMkLst", "sldLayoutMkLst", "sldMasterMkLst", "sldMkLst", "CT_ChangesInfo", "CT_DocumentChangesList", "CT_DocumentChanges", "CT_SlideChanges", "CT_MainMasterChanges", "CT_SlideLayoutChanges", "CT_CommentAuthorChanges", "CT_CommentChanges", "CT_SlideMoniker", "CT_MainMasterMoniker", "CT_SlideLayoutMoniker", "CT_CommentMoniker", "CT_CommentAuthorMoniker", "CT_DocumentMoniker"]
facts: ["pml.pptxCmd.namespaceOverview","pml.pptxCmd.elementToTypeMap","pml.pptxCmd.changesInfoAndUserList","pml.pptxCmd.documentChangeNode","pml.pptxCmd.slideChangeNode","pml.pptxCmd.masterAndLayoutChangeNodes","pml.pptxCmd.commentAuthorAndCommentNodes","pml.pptxCmd.monikerAtoms","pml.pptxCmd.monikerListGrammar","pml.pptxCmd.changeNodeReferences","pml.pptxCmd.extensibilityAndOrdering"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PresentationML command namespace: change records and monikers

**What a viewer does with it:** read `chgInfo` as a per-user edit journal, resolve each moniker list to a target object, then dispatch the change node beneath it by element name.

## Namespace and elements

The namespace is `office/powerpoint/2013/main/command` (conventionally prefixed `pc`). The root `chgInfo` carries one or more `docChgLst` blocks. Eight top-level moniker-list elements (`cmAuthorMkLst`, `cmMkLst`, `docMkLst`, `sldBaseMkLst`, `sldLayoutMkLst`, `sldMasterMkLst`, `sldMkLst`) are declared here; `sldMkLst` is also referenced by a comment.

## Change nodes

- **ChangesInfo / DocumentChangesList:** a list wrapper per user. Optional `chgData` (from the MS-ODRAWXML change model) names the editor, then zero or more `docChg`, then optional `extLst`.
- **DocumentChanges:** one edit. Optional `chgData`, required `docMkLst`, then any number of `sldChg`, `sldMasterChg`, and `cmAuthorChg`, optional `extLst`. Required `chg` bit list.
- **SlideChanges:** required `sldMkLst`, then shape-level children (`spChg`, `grpChg`, `graphicFrameChg`, `picChg`, `inkChg`, `cxnChg`), then zero or more `cmChg`, optional `extLst`. Required `chg`.
- **MainMasterChanges:** required `sldMasterMkLst`, the same shape-level children, then `sldLayoutChg` entries, optional `extLst`. Required `chg`.
- **SlideLayoutChanges:** required `sldLayoutMkLst`, shape-level children only, optional `extLst`. Required `chg`. It has no nested layouts and no comments.
- **CommentAuthorChanges / CommentChanges:** required moniker list and `chg`, optional `chgData` and `extLst`.

Shape-level children are not defined here. Each one is an `ac:` change descriptor from MS-ODRAWXML (for example `ac:CT_ShapeChanges`, `ac:CT_PictureChanges`), so reuse the drawing change code for them.

## Moniker atoms

- `CT_CommentAuthorMoniker`: `id` (unsigned int, required).
- `CT_CommentMoniker`: `authorId` and `idx` (both required).
- `CT_DocumentMoniker`: empty; it only anchors the chain to the presentation.
- `CT_MainMasterMoniker`, `CT_SlideLayoutMoniker`, `CT_SlideMoniker`: required `sldId`, optional `cId` (a creation id).

## Moniker list ordering

Every list begins with a document moniker, then appends its own leaf:

| List | Chain after the document moniker |
| --- | --- |
| Document | nothing else |
| Comment author | author moniker |
| Slide | slide moniker |
| Comment | slide moniker, then comment moniker |
| Main master | main master moniker |
| Slide layout | main master moniker, then slide layout moniker |

The slide-base list is a choice among the master, layout, and slide chains. Check depth against this table before lookup; a malformed chain should be skipped rather than guessed.

## Extensibility and ordering

Child sequences are strict. `chgData` (when present) comes first, and `extLst` comes last. Unknown extension content is ignored. Out-of-order children are invalid.

## Viewer checklist

1. Walk `chgInfo` → `docChgLst` to attribute edits to a user.
2. Dispatch each `docChg` child by element name.
3. Resolve every moniker list, checking chain depth.
4. Render shape-level changes via the MS-ODRAWXML descriptors.
5. Use the bit tokens (see the companion page) as coarse labels.
