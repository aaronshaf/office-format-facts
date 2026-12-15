---
id: "wml/links-notes"
title: "Word hyperlinks, bookmarks, footnotes, and endnotes"
format: "OOXML WordprocessingML"
elements: ["w:hyperlink","w:bookmarkStart","w:bookmarkEnd","w:footnoteReference","w:endnoteReference"]
facts: ["wml.hyperlink","wml.hyperlink.anchor","wml.bookmark.range","wml.bookmark.internal","wml.footnotes.part","wml.endnotes.part","wml.footnote.special","wml.footnote.ref","wml.note.pr","wml.note.placement","wml.note.bodyMarks","wml.linksNotes.viewer","wml.footnotes.leadingSpaceAlignment","wml.footnotes.superscriptSizing","wml.footnotes.multiColumnLayout","wml.footnotes.interNoteSpacing"]
tests: ["corpus/docx/t17-hyperlinks-bookmarks.docx","corpus/docx/t18-footnotes-endnotes.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word hyperlinks, bookmarks, and notes

**What a viewer does with it:** resolve clickable targets on hyperlinks, match bookmark ids across inline ranges, ignore divider entries in note parts, and place footnote or endnote blocks according to section/document settings.

## Hyperlinks and bookmarks

`w:hyperlink` sits inside `w:p`, wrapping `w:r` runs and nested run-level wrappers. It carries `r:id` (pointing to an external URI in `document.xml.rels` with `TargetMode="External"`), `w:anchor` (internal bookmark name), `w:tooltip`, `w:tgtFrame`, `w:docLocation`, and `w:history`. When both `r:id` and `w:anchor` are present, append `#<anchor>` to the external URI; when only `w:anchor` appears, target `#<anchor>` within the document.

`w:bookmarkStart` (`w:id`, `w:name`, optional 0-based `w:colFirst` and `w:colLast` for spanned table columns) and `w:bookmarkEnd` (`w:id`) are non-hierarchical point markers paired by integer `w:id`, allowing ranges to cross paragraph and table boundaries. Bookmark names starting with an underscore (`_GoBack`, `_Toc`, `_Ref`) mark internal editor anchors rather than user-authored bookmarks (hidden visibility in Microsoft Word needs confirmation).

## Footnotes and endnotes

Note containers live in `/word/footnotes.xml` (`w:footnotes`) and `/word/endnotes.xml` (`w:endnotes`), linked from `document.xml.rels` and keyed by integer `w:id`. Body runs insert `w:footnoteReference` or `w:endnoteReference` with `w:id` and optional `w:customMarkFollows`. Inside note stories, runs use `w:footnoteRef` or `w:endnoteRef` to print the matching note counter automatically, and `w:separator` / `w:continuationSeparator` to draw divider rules.

Entries whose `w:type` is `separator`, `continuationSeparator`, or `continuationNotice` (typically `w:id="-1"` or `"0"`) hold divider graphics rather than `normal` note bodies and must be excluded from user-visible note numbering. `w:footnotePr` and `w:endnotePr` appear in `w:settings` and `w:sectPr` to configure `w:pos`, `w:numFmt`, `w:numStart`, and `w:numRestart` (`continuous`, `eachSect`, `eachPage`). Footnote `w:pos` accepts `pageBottom` (default), `beneathText`, `sectEnd`, and `docEnd`; endnote `w:pos` accepts `sectEnd` and `docEnd` (default), while `w:sectPr/w:noEndnote` defers section-end endnotes past that section. Real Word footnotes may also align footnote markers with preserved leading space runs (`<w:t xml:space="preserve">...</w:t>`) placed strictly before `<w:footnoteRef/>` rather than `<w:ind>`, so HTML-based viewers must preserve or measure those leading spaces before injecting the marker. Superscript `<w:footnoteRef/>` markers (`w:vertAlign="superscript"`) scale relative to the footnote run's resolved `w:sz` (~65%, e.g. `5.2pt` for `8pt` notes) rather than the document's default body font size. Inside multi-column sections (`w:cols/@w:num > 1`, absent `w:compat/w:footnoteLayoutLikeWW8`), footnotes lay out at single-column width at the bottom of Column 1 while Columns 2..N flow full height to the bottom margin. Vertical spacing between consecutive footnotes comes solely from each footnote paragraph's resolved `w:spacing/@w:before`/`@w:after` with no implicit extra gap.

## Viewer checklist

- Combine `r:id` target URIs with `#anchor` fragments when resolving `w:hyperlink`.
- Pair `w:bookmarkStart` and `w:bookmarkEnd` by `w:id` independently of paragraph or table nesting.
- Exclude `separator`, `continuationSeparator`, and `continuationNotice` entries when numbering notes and lay out note bodies outside main body paragraphs.
