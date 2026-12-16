---
id: "pml/modern-comments-tasks-reactions"
title: "Modern threaded comments, tasks, and reactions (MS-PPTX §2.1.5–§2.1.6, §2.16, §2.18–§2.21)"
format: "ooxml"
facts: ["pml.collab.commentPart","pml.collab.authorPart","pml.collab.p188Vocabulary","pml.collab.commentRel","pml.collab.authorModel","pml.collab.commentContentModel","pml.collab.commentAnchor","pml.collab.commentReply","pml.collab.idAndStatusTypes","pml.collab.v2Monikers","pml.collab.v2Changes","pml.collab.v2ChangeBits","pml.collab.taskDetails","pml.collab.taskHistoryEvent","pml.collab.taskEventPayloads","pml.collab.taskAnchor","pml.collab.reactions"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Modern threaded comments, tasks, and reactions

**What a viewer does with it:** from each slide, follow `commentRel` to the p188 comments part, join GUID `authorId` values against the deck-wide authors part, draw `txBody` threads with reply nesting, then overlay task history and emoji reactions when those extensions are present.

## OPC parts

| Part | Media type | Incoming relationship | Root |
|------|------------|-----------------------|------|
| Comments (modern) | `application/vnd.ms-powerpoint.comments+xml` | explicit Internal `relationships/comments` from a Slide part | `cmLst` |
| Authors | `application/vnd.ms-powerpoint.authors+xml` | implicit Internal `relationships/authors` from the Presentation part | `authorLst` |

At most one authors part exists, and it has no outbound links. Schema vocabulary is `office/powerpoint/2018/8/main` (prefix `p188`).

On the ISO slide, `p:extLst/p:ext` with URI token `{6950BFC3-D8DA-4A85-94F7-54DA5524770B}` holds `commentRel` (`CT_CommentRelationship`) whose required `r:id` names the modern comments part.

## Authors and comment v2 tree

`authorLst` lists `author` (`CT_Author`) rows. Required attributes: GUID `id` (`ST_AuthorId`), `name`, `userId`, `providerId`. Optional `initials`. The user/provider pair is the same identity used by presence-info.

`cmLst` lists `cm` (`CT_Comment`):

1. **Anchor** (`EG_CommentAnchor`): one of `pc:sldMkLst`, `ac:deMkLst`, `ac:txMkLst`, or empty `unknownAnchor`.
2. Optional `pos` (`a:CT_Point2D`) from the first anchored object's top-left.
3. Optional `replyLst`.
4. Optional `txBody` / `extLst`.

Shared `AG_CommentProperties`: required GUID `id` (`ST_CommentId`), `authorId`, `created`; optional `status` (`active` default, `resolved`, `closed`). Extra comment-only fields: `startDate`, `dueDate`, `assignedTo` (space-separated author GUIDs), `complete` (default `0%`), `title`.

Replies (`CT_CommentReply`) reuse the same property group and body, but they do not carry their own anchor.

## Command monikers and change bits

Namespace `office/powerpoint/2019/9/main/command` (`pc2`):

- `cmMkLst` / `CT_CommentV2MonikerList` = slide moniker list + `pc2:cmMK` (`@id` GUID).
- `cmRplyMkLst` / `CT_CommentReplyV2MonikerList` = that chain + `pc2:cmRplyMk` (`@id` GUID).

Namespace `office/powerpoint/2022/06/main/command`:

- `cmChg` (`CT_CommentV2Changes`): optional `ac:chgData`, required `pc2:cmMkLst`, zero or more `cmRplyChg`, required `@chg`.
- Nested `CT_CommentReplyV2Changes`: required `pc2:cmRplyMkLst` plus `@chg`.

Comment bit tokens: `add`, `del`, `mod`, `modTsk`, `modRxn`. Reply tokens omit `modTsk`. `ST_*ChangeBits` are space-separated lists of those tokens.

## Tasks

`taskDetails` (`office/powerpoint/2022/08/main`) requires a `history` of `event` rows (`CT_TaskHistoryEvent`). Each row has UTC `@time`, GUID `@id`, required `atrbtn` (who acted), optional `anchr` (`CT_TaskAnchor` → `CT_CommentAnchor/@id` of the comment or reply), and one of:

| Child | Payload |
|-------|---------|
| `add` / `unasgnAll` | empty |
| `asgn` | `authorId` of the assignee |
| `title` | `@val` string |
| `date` | optional UTC `@stDt` / `@endDt` |
| `pcntCmplt` | `@val` 0–100 |
| `undo` | GUID of the history row being reversed |
| `unknown` | empty stub |

Replay the log, skipping undone rows, to recover live title, schedule, progress, and assignee.

## Reactions

`reactions` (`office/powerpoint/2022/03/main`) lists `rxn` (`CT_Reaction`) grouped by `@type` (typically a Unicode emoji). Each `instance` (`CT_ReactionInstance`) records UTC `@time` and `authorId`.
