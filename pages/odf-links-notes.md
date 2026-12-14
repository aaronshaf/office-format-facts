---
id: "odf/links-notes"
title: "ODF hyperlinks, bookmarks, and inline notes"
format: "OpenDocument Text"
elements: ["text:a","text:bookmark","text:bookmark-start","text:bookmark-end","text:note"]
facts: ["odf.link","odf.link.anchor","odf.bookmark.point","odf.bookmark.range","odf.note.inline","odf.note.citationBody","odf.notes-configuration","odf.linksNotes.viewer","odf.link.targetAndStyles","odf.referenceMark.pointAndRange","odf.crossRef.fields","odf.notesConfig.continuationAndPlacement"]
tests: ["corpus/odt/t17-hyperlinks-bookmarks.odt","corpus/odt/t18-footnotes-endnotes.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF hyperlinks, bookmarks, and inline notes

**What a viewer does with it:** resolve link URIs and `#fragment` targets, pair point/range bookmarks and reference marks by `text:name`, evaluate cross-reference fields, and extract inline `text:note-citation` markers while diverting `text:note-body` blocks to note areas.

## Hyperlinks, bookmarks, reference marks, and cross-references

`text:a` wraps mixed inline text and spans, encoding external URIs or internal `#<target-name>` jumps directly in `xlink:href` (`xlink:type="simple"`, `xlink:actuate="onRequest"`, `xlink:show` in `new|replace`), alongside `office:target-frame-name` (`_blank`, `_parent`, `_self`, `_top`, or `<named-frame>`), `office:name`, `office:title` (tooltip), `text:style-name` (unvisited), and `text:visited-style-name` (visited).

Point targets use empty `text:bookmark` (`text:name`, `xml:id`) or `text:reference-mark` (`text:name`); ranged spans pair `text:bookmark-start`/`text:bookmark-end` or `text:reference-mark-start`/`text:reference-mark-end` across inline and block boundaries by shared `text:name` strings. Cross-reference fields (`text:bookmark-ref`, `text:reference-ref`, `text:note-ref`, `text:sequence-ref`) resolve `text:ref-name` against target `text:name` or note `text:id` (`text:note-ref` adds `text:note-class` `footnote|endnote`) and format via `text:reference-format` (default `page`; `chapter`, `direction`, `text`, list-label `number`/`number-no-superior`/`number-all-superior`, or sequence `caption`/`category-and-value`/`value`).

## Inline footnotes, endnotes, and configuration

`text:note` (`text:id`, `text:note-class` `footnote|endnote`) sits inline inside `text:p` rather than in a separate XML part, sequencing `text:note-citation` (inline marker, optionally overridden by `text:label`) and `text:note-body` (paragraphs or lists placed in the note area).

`text:notes-configuration` inside `office:styles` or `style:section-properties` sets `text:note-class`, `style:num-format`, `style:num-prefix`, `style:num-suffix`, `style:num-letter-sync`, `text:start-value` (default `1`), `text:start-numbering-at` (`document`, `chapter`, `page`), `text:footnotes-position` (`text`, `page`, `section`, `document`), `text:citation-style-name`, `text:citation-body-style-name`, `text:default-style-name`, and `text:master-page-name`. Optional child strings `text:note-continuation-notice-forward` and `text:note-continuation-notice-backward` supply split-footnote continuation notices across pages.

## Viewer checklist

- Keep `text:note-citation` inline and divert `text:note-body` paragraphs out of main body prose extraction.
- Pair `text:bookmark-start`/`end` and `text:reference-mark-start`/`end` using `text:name` strings.
- Resolve `#` fragments in `xlink:href` and `text:ref-name` cross-references against bookmarks, reference marks, notes, and headings.
