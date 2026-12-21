---
id: "odf/index-marks"
title: "ODF index marks (ODF 1.4 Part 3 §8.1)"
format: "ODF 1.4 Schema"
elements: ["text:toc-mark-start","text:toc-mark-end","text:toc-mark","text:user-index-mark-start","text:user-index-mark-end","text:user-index-mark","text:alphabetical-index-mark-start","text:alphabetical-index-mark-end","text:alphabetical-index-mark"]
facts: ["odf.indexMarks.familiesAndPairing","odf.indexMarks.tocRangeElements","odf.indexMarks.tocPointElement","odf.indexMarks.userRangeElements","odf.indexMarks.userPointElement","odf.indexMarks.alphabeticalRangeElements","odf.indexMarks.alphabeticalPointElement","odf.indexMarks.sharedParentContexts","odf.indexMarks.childAndCharacterDataModel","odf.indexMarks.outlineLevelAttribute","odf.indexMarks.userIndexNameLinking","odf.indexMarks.alphabeticalKeysAndPhonetics","odf.indexMarks.mainEntryFlag","odf.indexMarks.idValueSpace","odf.indexMarks.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF index marks

**What a viewer does with it:** draw nothing for any of the nine index mark elements, keep the layout position they occupy, and keep the ordinary text that sits between a range's two halves.

## Concepts

Index marks tag places in the body text that feed three kinds of generated index: a table of contents, named user-defined indexes, and alphabetical indexes. Each family offers two shapes. A *range* is a pair of elements, a start and an end, that bracket some text. A *point* is a single self-contained element placed at one position. Start and end halves of a range are tied together by a shared `text:id` value.

## Elements

| Family | Range start | Range end | Point |
|--------|-------------|-----------|-------|
| Table of contents | `text:toc-mark-start` | `text:toc-mark-end` | `text:toc-mark` |
| User-defined | `text:user-index-mark-start` | `text:user-index-mark-end` | `text:user-index-mark` |
| Alphabetical | `text:alphabetical-index-mark-start` | `text:alphabetical-index-mark-end` | `text:alphabetical-index-mark` |

None of the nine may contain child elements, and none carries character data of its own. Entry text is the ordinary sibling text found between a range's start and its end.

All nine are inline and share one parent set: they may appear inside `text:a`, `text:h`, `text:meta`, `text:meta-field`, `text:p`, `text:ruby-base`, or `text:span`.

## Pairing and placement

- The two halves of one range share an identical `text:id`. That value is unique across the document, except that it repeats once on the matching end element.
- Both halves of a range sit inside one paragraph, with the start preceding the end in reading order.
- Descriptive attributes live on the start element. The end element carries only `text:id`.
- Ranges may overlap each other.

## Per-element attributes

- `text:toc-mark-start`: `text:id`, `text:outline-level`.
- `text:toc-mark-end`: `text:id`.
- `text:toc-mark`: `text:outline-level`, `text:string-value`. It has no end element.
- `text:user-index-mark-start`: `text:id`, `text:index-name`, `text:outline-level`.
- `text:user-index-mark-end`: `text:id`.
- `text:user-index-mark`: `text:index-name`, `text:outline-level`, `text:string-value`.
- `text:alphabetical-index-mark-start`: `text:id`, `text:key1`, `text:key1-phonetic`, `text:key2`, `text:key2-phonetic`, `text:main-entry`, `text:string-value-phonetic`.
- `text:alphabetical-index-mark-end`: `text:id`.
- `text:alphabetical-index-mark`: `text:key1`, `text:key1-phonetic`, `text:key2`, `text:key2-phonetic`, `text:main-entry`, `text:string-value`, `text:string-value-phonetic`.

Alphabetical marks have no `text:outline-level`. Its key-count-to-level mapping is defined only for alphabetical entry templates.

## Attribute meanings

- `text:outline-level` is an optional hint for generated indexes. The index-mark subsections give no datatype of their own for it, so treat the value as a level number from the general definition.
- `text:index-name` is a string. A user-defined index selects the marks whose name matches its own, so several user indexes can coexist in one document. The user-mark end element has no name and is matched through `text:id` alone.
- `text:id` on range marks is a string, compared by exact equality, even though the general `text:id` definition names an NCName.
- Alphabetical keys (`text:key1`, `text:key2`), their phonetic forms, and `text:string-value-phonetic` are strings used only for sorting and description during index generation.
- `text:main-entry` is a boolean with default `false`. `true` marks the designated main entry among several marks that point to the same index entry. `false` means no mark in the group is designated.

## Viewer checklist

- Draw no glyphs, spacing, or boxes for any of the nine elements, but keep the position they occupy so line breaks and offsets stay stable.
- Keep the text between a range start and its matching end, since it is ordinary body text.
- Pair range halves by `text:id` within one paragraph. Drop unmatched halves silently rather than failing.
- Never read `text:string-value` or `text:string-value-phonetic` as body text, for alphabetical or user marks.
- Pass `text:index-name`, `text:outline-level`, and key attributes through to any index generator, without treating them as visible formatting.
- Do not descend into index mark elements looking for text; read entry text from the siblings between start and end.
