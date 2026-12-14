---
id: "odf/links-notes"
title: "ODF hyperlinks, bookmarks, and inline notes"
format: "OpenDocument Text"
elements: ["text:a","text:bookmark","text:bookmark-start","text:bookmark-end","text:note"]
facts: ["odf.link","odf.link.anchor","odf.bookmark.point","odf.bookmark.range","odf.note.inline","odf.note.citationBody","odf.notes-configuration","odf.linksNotes.viewer"]
tests: ["corpus/odt/t17-hyperlinks-bookmarks.odt","corpus/odt/t18-footnotes-endnotes.odt"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF hyperlinks, bookmarks, and notes

**What a viewer does with it:** read `xlink:href` targets on links, match string bookmark names, and lift inline `text:note-body` blocks out of body paragraph sentences.

## Links and bookmarks

`text:a` wraps inline spans and text, carrying its destination URI or `#bookmark` fragment directly in `xlink:href` alongside optional `office:name` and `office:title` attributes.

Point bookmarks use `text:bookmark` with `text:name`. Ranged bookmarks pair `text:bookmark-start` and `text:bookmark-end` by shared `text:name` strings rather than numeric identifiers.

## Inline footnotes and endnotes

Unlike OOXML's separate `footnotes.xml` and `endnotes.xml` parts, ODF embeds `text:note` (`text:id`, `text:note-class="footnote"|"endnote"`) inline inside `text:p`. Each `text:note` holds `text:note-citation` (the inline marker label) followed by `text:note-body` (block paragraphs rendered in the footnote or endnote area).

`text:notes-configuration` in `office:styles` selects `style:num-format`, `text:start-value`, and `text:start-numbering-at` (`document`, `chapter`, `page`).

## Viewer checklist

- Keep `text:note-citation` inline and move `text:note-body` paragraphs out of main text extraction.
- Match `text:bookmark-start` and `text:bookmark-end` using `text:name` strings.
- Strip or resolve `#` anchors in `xlink:href` against bookmarks and headings.
