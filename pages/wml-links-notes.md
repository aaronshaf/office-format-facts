---
id: "wml/links-notes"
title: "Word hyperlinks, bookmarks, footnotes, and endnotes"
format: "OOXML WordprocessingML"
elements: ["w:hyperlink","w:bookmarkStart","w:bookmarkEnd","w:footnoteReference","w:endnoteReference"]
facts: ["wml.hyperlink","wml.hyperlink.anchor","wml.bookmark.range","wml.bookmark.internal","wml.footnotes.part","wml.endnotes.part","wml.footnote.special","wml.footnote.ref","wml.note.pr","wml.linksNotes.viewer"]
tests: ["corpus/docx/t17-hyperlinks-bookmarks.docx","corpus/docx/t18-footnotes-endnotes.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word hyperlinks, bookmarks, and notes

**What a viewer does with it:** resolve clickable targets on hyperlinks, match bookmark ids across inline ranges, ignore divider entries in note parts, and place footnote or endnote blocks outside main prose.

## Hyperlinks and bookmarks

`w:hyperlink` wraps inline runs inside `w:p`. External destinations resolve `r:id` via `word/_rels/document.xml.rels` (`TargetMode="External"`), whereas `w:anchor` names an internal bookmark; when both appear, append `#<anchor>` to the external URI.

`w:bookmarkStart` and `w:bookmarkEnd` are point markers paired by integer `w:id` rather than parent/child nesting, so bookmark ranges can cross paragraph and table boundaries. Names beginning with `_` (`_GoBack`, `_Toc`, `_Ref`) are editor-generated markers rather than user-authored targets (Word display rules pending confirmation).

## Footnotes and endnotes

Note bodies live in `/word/footnotes.xml` (`w:footnotes`) and `/word/endnotes.xml` (`w:endnotes`), linked from `document.xml.rels`. Body runs embed `w:footnoteReference` or `w:endnoteReference` carrying `w:id` (and optional `w:customMarkFollows`).

Entries marked with `w:type` (`separator`, `continuationSeparator`, `continuationNotice`) — typically `w:id="-1"` or `"0"` — supply separator lines rather than numbered notes and must not appear in user note counters. `w:footnotePr` and `w:endnotePr` configure `w:numFmt`, `w:numStart`, `w:pos`, and `w:numRestart` (`continuous`, `eachSect`, `eachPage`).

## Viewer checklist

- Combine `r:id` target URIs with `#anchor` fragments when resolving `w:hyperlink`.
- Skip `separator`, `continuationSeparator`, and `continuationNotice` entries when numbering notes.
- Pair `w:bookmarkStart` and `w:bookmarkEnd` by `w:id` independently of paragraph nesting.
