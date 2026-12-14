---
id: "wml/revisions-comments"
title: "Word tracked changes and comments"
format: "OOXML WordprocessingML"
elements: ["w:ins","w:del","w:delText","w:moveFrom","w:moveTo","w:commentRangeStart","w:commentRangeEnd","w:commentReference"]
facts: ["wml.ins","wml.del","wml.del.paraBreak","wml.move.range","wml.comments.part","wml.comment.range","wml.comment.ref","wml.revisions.viewerMode","wml.change.formattingHistory","wml.change.tableRowAndCell","wml.comments.extended","wml.comments.idsAndExtensible","wml.revisions.viewer"]
tests: ["corpus/docx/t21-revisions-comments.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word tracked changes and comments

**What a viewer does with it:** filter inline, paragraph-break, row/cell, and formatting revisions by view mode (`final`, `original`, `allMarkup`), and resolve comment threads across `/word/comments*.xml` parts.

## Tracked insertions, deletions, moves, and formatting history

Inside `w:p`, `w:ins` (required `w:id`, `w:author`, optional `w:date`) wraps inserted runs whose text stays in normal `w:t`, while `w:del` stores deleted run text in `w:delText` (`xml:space="preserve"`) and deleted field codes in `w:delInstrText`. A `w:del` inside `w:pPr/w:rPr` records a deleted paragraph mark merging the paragraph with the next in final view (Microsoft Word rendering needs confirmation). Moves pair `w:moveFrom` (original view) and `w:moveTo` (final view) via range markers (`w:moveFromRangeStart`/`End`, `w:moveToRangeStart`/`End`) sharing `@w:name` alongside `@w:id`, `@w:author`, `@w:date`.

Formatting changes store the accepted state on the enclosing container and the pre-revision snapshot child inside `w:rPrChange`, `w:pPrChange`, `w:sectPrChange`, `w:tblPrChange`, `w:trPrChange`, `w:tcPrChange` (required `@w:id`, `@w:author`, optional ISO 8601 `@w:date`), or `w:tblGridChange` (`@w:id` only). Table structural tracking uses `w:trPr/w:ins`, `w:trPr/w:del`, `w:tcPr/w:cellIns`, `w:tcPr/w:cellDel`, and `w:tcPr/w:cellMerge` (`@w:vMerge` and `@w:vMergeOrig`: `cont` or `rest`).

- **Final view:** keep plain runs and `w:ins`; drop `w:del` and `w:delText`.
- **Original view:** keep plain runs and `w:delText`; drop `w:ins`.
- **All markup:** display plain, inserted, and deleted spans distinctly.

## Comments and extended comment parts

`/word/comments.xml` (`w:comments/w:comment` with `w:id`, `w:author`, optional `w:date`, `w:initials`, and `w:p` blocks often opening with `w:annotationRef`) stores comment bodies. In the story XML, `w:commentRangeStart` and `w:commentRangeEnd` pair by `w:id`, and an empty `w:r/w:commentReference` marks the anchor position (skip in plain text extraction).

Modern Word threading and metadata span three companion parts:

- `/word/commentsExtended.xml` (`w15:commentsEx/w15:commentEx`, `http://schemas.microsoft.com/office/word/2012/wordml`) pairs `@w15:paraId` to the `@w14:paraId` on the comment's final `w:p`, with `@w15:paraIdParent` for replies and `@w15:done` (default `0`) for resolved state.
- `/word/commentsIds.xml` (`w16cid:commentsIds/w16cid:commentId`, `http://schemas.microsoft.com/office/word/2016/wordml/cid`) maps `@w16cid:paraId` to 8-hex `@w16cid:durableId` (`0 < id < 0x7FFFFFFF`).
- `/word/commentsExtensible.xml` (`w16cex:commentsExtensible/w16cex:commentExtensible`, `http://schemas.microsoft.com/office/word/2018/wordml/cex`) attaches `@w16cex:dateUtc` and `@w16cex:intelligentPlaceholder` (skip placeholder comments when true) by `@w16cex:durableId`.

## Viewer checklist

- Descend into `w:ins` and prune `w:del` subtrees during accepted/final text extraction.
- Read accepted formatting directly from enclosing `*Pr` containers while ignoring `*PrChange` snapshots unless rendering revision diffs.
- Pair `w:commentRangeStart`/`End` and `w:commentReference` with `/word/comments.xml` by `w:id`.
