---
id: "odf/index-template-entries"
title: "ODF index template entries (ODF 1.4 Part 3 §8.13)"
format: "ODF 1.4 Schema"
elements: ["text:index-entry-chapter","text:index-entry-text","text:index-entry-page-number","text:index-entry-span","text:index-entry-bibliography","text:index-entry-tab-stop","text:index-entry-link-start","text:index-entry-link-end"]
facts: ["odf.indexTemplateEntries.roleAndComposition","odf.indexTemplateEntries.chapterElement","odf.indexTemplateEntries.textElement","odf.indexTemplateEntries.pageNumberElement","odf.indexTemplateEntries.spanElement","odf.indexTemplateEntries.bibliographyElement","odf.indexTemplateEntries.tabStopElement","odf.indexTemplateEntries.linkStartEndElements","odf.indexTemplateEntries.parentMembership","odf.indexTemplateEntries.childAndCharacterDataModel","odf.indexTemplateEntries.chapterDisplayAndOutline","odf.indexTemplateEntries.tabStopAttributes","odf.indexTemplateEntries.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF index template entries

**What a viewer does with it:** leave the eight template tokens unread for painting, and draw the already-stored paragraphs in `text:index-body`. Templates describe how a producer rebuilds an index row; they are not the row a reader sees.

## Concepts

Index entry templates are recipes. Each of the seven index families (table of contents, illustration, table, object, user-defined, alphabetical, bibliography) holds an `*-entry-template` whose children are placeholder tokens. A generator walks those tokens, fills dynamic slots, copies constant span text, and writes finished paragraphs into the index body. A static viewer then paints that body and ignores the recipe.

All eight tokens may carry `text:style-name`, naming a text-family style for that slice of a generated row. None of them nest further elements. Only `text:index-entry-span` holds character data.

## Elements

| Token | Role | Dynamic? |
|-------|------|----------|
| `text:index-entry-chapter` | Chapter number or title of the indexed location | yes |
| `text:index-entry-text` | Harvested entry wording | yes |
| `text:index-entry-page-number` | Page of the indexed location | yes |
| `text:index-entry-span` | Constant filler (punctuation, labels, separators) | no (literal text) |
| `text:index-entry-bibliography` | One bibliographic property | yes |
| `text:index-entry-tab-stop` | Tab between neighboring slots | yes (geometry) |
| `text:index-entry-link-start` | Opens a hyperlink around a stretch of the row | brackets |
| `text:index-entry-link-end` | Closes that stretch | brackets |

The heading prose for `text:index-entry-page-number` talks about a chapter number. That wording matches the chapter token; the element itself is the page-number slot.

A generator typically turns a link-start/link-end pair into a `text:a` run inside the stored index body.

## Parent templates

Six parents are shared by chapter, entry text, and page-number:

- `text:table-of-content-entry-template`
- `text:illustration-index-entry-template`
- `text:table-index-entry-template`
- `text:object-index-entry-template`
- `text:user-index-entry-template`
- `text:alphabetical-index-entry-template`

`text:index-entry-span` and `text:index-entry-tab-stop` accept those six plus `text:bibliography-entry-template`.

`text:index-entry-bibliography` is bibliography-only: it appears solely under `text:bibliography-entry-template`.

`text:index-entry-link-start` and `text:index-entry-link-end` are link-only: they appear on illustration, object, table, table-of-content, and user templates, and they do **not** appear on alphabetical templates or bibliography templates.

## Per-element attributes

- `text:index-entry-chapter`: `text:display`, `text:outline-level`, `text:style-name`.
- `text:index-entry-text`: `text:style-name`.
- `text:index-entry-page-number`: `text:style-name`.
- `text:index-entry-span`: `text:style-name`, plus character data.
- `text:index-entry-bibliography`: `text:bibliography-data-field`, `text:style-name`.
- `text:index-entry-tab-stop`: `style:leader-char`, `style:position`, `style:type`, `text:style-name`.
- `text:index-entry-link-start`: `text:style-name`.
- `text:index-entry-link-end`: `text:style-name`.

## Attribute meanings

- `text:display` on the chapter token selects `name`, `number` (default), `number-and-name`, `plain-number`, or `plain-number-and-name`. `number` keeps outline prefix and suffix; `plain-number` strips them. `text:outline-level` is a positive integer naming which outline depth feeds the slot.
- `text:bibliography-data-field` names the bibliographic property to emit (`address`, `author`, `title`, `year`, `isbn`, `url`, and the rest of the 32 listed tokens).
- `style:type` on a tab token is `left` or `right`. `style:position` (a length) is required when the type is `left` and must be omitted when the type is `right`. Distance is taken from the left indent or the left margin according to `text:relative-tab-stop-position` on the enclosing index source. `style:leader-char` is a single fill character for the tab gap.

## Viewer checklist

- Do not rebuild index rows from template tokens during ordinary display; paint the stored `text:index-body`.
- Template tokens except `text:index-entry-span` are empty. Span text is a constant copied into generated rows, not live body content.
- `text:index-entry-bibliography` exists only on bibliography templates; skip it elsewhere.
- Link-start and link-end never appear on alphabetical or bibliography templates. Hyperlinks a reader follows live in the cached paragraphs.
- Chapter display, outline level, tab type, tab position, and bibliography-data-field are generation knobs, not paint-time formatting of the body.
- Do not descend looking for nested markup. The sole in-template text is the constant string on a span token.
