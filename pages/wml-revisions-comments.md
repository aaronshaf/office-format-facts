---
id: "wml/revisions-comments"
title: "Word tracked changes and comments"
format: "OOXML WordprocessingML"
elements: ["w:ins","w:del","w:delText","w:moveFrom","w:moveTo","w:commentRangeStart","w:commentRangeEnd","w:commentReference"]
facts: ["wml.ins","wml.del","wml.del.paraBreak","wml.move.range","wml.comments.part","wml.comment.range","wml.comment.ref","wml.revisions.viewerMode","wml.revisions.viewer"]
tests: ["corpus/docx/t21-revisions-comments.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word tracked changes and comments

**What a viewer does with it:** filter `w:ins` and `w:del` runs according to the selected view mode (`final`, `original`, or `allMarkup`) and pair comment anchors against `/word/comments.xml`.

## Tracked insertions, deletions, and moves

Inserted runs are wrapped in `w:ins` (`w:id`, `w:author`, `w:date`) directly inside `w:p`, so viewers cannot assume direct `w:r` children are the only body text. Deleted runs live inside `w:del` and carry their text in `w:delText` rather than `w:t`.

A `w:del` marker inside `w:pPr/w:rPr` records a deleted paragraph mark that joins adjacent paragraphs in final view (Word verification queued). Moves separate source spans (`w:moveFrom`) from destination spans (`w:moveTo`) linked by matching range markers.

## View-mode filtering

- **Final view:** keep plain runs and descend into `w:ins`; drop `w:del`/`w:delText`.
- **Original view:** keep plain runs and `w:delText`; drop `w:ins`.
- **All markup:** display plain, inserted, and deleted spans with revision styling.

## Comments

Comment bodies live in `/word/comments.xml` (`w:comments`/`w:comment` keyed by `w:id` with `w:author`, `w:date`, `w:initials`). In `document.xml`, `w:commentRangeStart` and `w:commentRangeEnd` mark the highlighted range by `w:id`, while an empty `w:commentReference` inside a run marks the anchor position (skip it in plain text output).

## Viewer checklist

- Walk `w:ins` runs for accepted/final text while pruning `w:del` subtrees.
- Strip `w:commentReference` markers during plain body text extraction.
- Pair `w:commentRangeStart` and `w:commentRangeEnd` with matching `/word/comments.xml` entries by `w:id`.
