---
id: "pml/pptx-command-change-bits"
title: "PresentationML command namespace: change bit tokens (MS-PPTX §2.12.4)"
format: "OOXML PresentationML (MS-PPTX)"
elements: ["ST_CommentAuthorChangeBit", "ST_CommentAuthorChangeBits", "ST_CommentChangeBit", "ST_CommentChangeBits", "ST_CreationId", "ST_DocumentChangeBit", "ST_DocumentChangeBits", "ST_MainMasterChangeBit", "ST_MainMasterChangeBits", "ST_SlideChangeBit", "ST_SlideChangeBits", "ST_SlideLayoutChangeBit", "ST_SlideLayoutChangeBits"]
facts: ["pml.pptxCmdBits.listModel","pml.pptxCmdBits.commentAuthorAndCommentTokens","pml.pptxCmdBits.documentTokens","pml.pptxCmdBits.slideTokens","pml.pptxCmdBits.mainMasterTokens","pml.pptxCmdBits.slideLayoutTokens","pml.pptxCmdBits.creationIdType","pml.pptxCmdBits.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PresentationML command namespace: change bit tokens

**What a viewer does with it:** split the `chg` attribute on whitespace, check each token against the enumeration for that node's family, then use the token as a coarse label beside the detailed child nodes.

## List model

Each single-token type is a closed token enumeration. Each `*Bits` type is a list of those tokens. The owning element's `chg` attribute is therefore a space-separated set of tokens, and one node can report several kinds of edit at once.

## Token counts

| Family | Single-token type | Tokens |
| --- | --- | --- |
| Comment author | ST_CommentAuthorChangeBit | 4 |
| Comment | ST_CommentChangeBit | 4 |
| Document | ST_DocumentChangeBit | 32 |
| Main master | ST_MainMasterChangeBit | 28 |
| Slide | ST_SlideChangeBit | 32 |
| Slide layout | ST_SlideLayoutChangeBit | 24 |

## Comment author and comment

- Author: `add`, `del`, `mod`, `replId`.
- Comment: `add`, `del`, `mod`, `replId`.

The spelling is shared but the target differs. Read the token against the node that carries it.

## Document

Tokens: `undo`, `redo`, `ext`, `custSel`, `mod`, `addSld`, `delSld`, `modSld`, `sldOrd`, `addMainMaster`, `delMainMaster`, `modMainMaster`, `mainMasterOrd`, `addSection`, `delSection`, `modSection`, `addCmAuthor`, `delCmAuthor`, `modCmAuthor`, `replTag`, `delTag`, `addCustShow`, `delCustShow`, `modCustShow`, `modNotesMaster`, `modHandout`, `modShowInfo`, `addOsfTaskPaneApp`, `delOsfTaskPaneApp`, `setSldSz`, `modRtl`, `modChgInfo`.

## Slide

Shape tokens (`addSp`, `delSp`, `modSp`, `spOrd`), generic element tokens (`new`, `add`, `del`, `mod`, `ord`, `replId`), transition and media (`modTransition`, `modMedia`, `setBg`), follow-master (`setFolMasterAnim`, `setFolMasterObjs`), colour and overrides (`modClrScheme`, `setClrOvrMap`, `delDesignElem`), animation (`addAnim`, `delAnim`, `modAnim`), string tags (`replTag`, `delTag`), visibility (`modShow`), comments (`addCm`, `delCm`, `modCm`), layout and notes (`chgLayout`, `modNotes`, `modNotesTx`), and sync (`setSldSyncInfo`, `newSectionLinks`).

## Main master

The slide set without the comment and notes tokens, plus layout membership: `addSldLayout`, `delSldLayout`, `modSldLayout`, `sldLayoutOrd`.

## Slide layout

The main-master set without the layout-membership tokens. A layout cannot report that a sibling layout was added.

## Creation identifier

`ST_CreationId` is an unsigned int. It appears as optional `cId` on slide, master, and layout monikers. Match by `sldId` first, then use `cId` as a tie-breaker when present; its absence is normal.

## Viewer checklist

1. Identify the node's family (document, slide, master, layout, comment author, or comment).
2. Split `chg` on whitespace and check each token against that family.
3. Flag unknown tokens and do not act on them.
4. Resolve the moniker list (see the companion page) before applying any token.
5. Use tokens as labels; read child nodes for the actual change.
