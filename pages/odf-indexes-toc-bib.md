---
id: "odf/indexes-toc-bib"
title: "ODF tables of contents, indexes, bibliography, and tracked format/table changes"
format: "odf"
elements: ["text:table-of-content","text:table-of-content-source","text:table-of-content-entry-template","text:index-body","text:index-title","text:alphabetical-index","text:illustration-index","text:table-index","text:object-index","text:user-index","text:bibliography","text:bibliography-mark","text:bibliography-configuration","text:format-change","table:tracked-changes"]
facts: ["odf.index.indexBodyPrecedence","odf.index.tocSourceOutlineLevels","odf.index.entryTemplateTokens","odf.index.indexTitleAndProtection","odf.index.alphabeticalIndexMarks","odf.index.tocAndUserIndexMarks","odf.index.illustrationTableObjectIndexes","odf.index.bibliographyMarkAndTypes","odf.index.bibliographyConfiguration","odf.index.trackedFormatChangeRecord","odf.index.spreadsheetTrackedTableChanges","odf.index.viewerChecklist"]
tests: ["corpus/odt/toc-index-body-and-bib.odt", "corpus/docx/toc-index-body-and-bib.docx", "corpus/ods/openformula-eval-and-3d.ods"]
written_from: "facts only (no spec text in writer context)"
---

# ODF tables of contents, indexes, bibliography, and tracked format/table changes

**What a viewer does with it:** render materialized `<text:index-body>` paragraphs (preserving any `<text:index-title>` and `<text:a>` hyperlink runs) directly rather than regenerating indexes, display inline `<text:bibliography-mark>` text for citations, treat `<text:format-change>` regions as metadata-only in final view, and skip `<table:tracked-changes>` history when reading live spreadsheet cells.

## Index containers, TOC sources, and entry templates

Every generated ODF index splits into two children: a `<text:*-source>` template used by editors when rebuilding entries and a cached `<text:index-body>` subtree holding already-formatted paragraphs. That split applies across all seven index families:

- **Navigation and custom listings:** `<text:table-of-content>` and `<text:user-index>`
- **Visual and embedded catalogs:** `<text:illustration-index>`, `<text:table-index>`, and `<text:object-index>`
- **Reference backmatter:** `<text:alphabetical-index>` and `<text:bibliography>`

Static readers render `<text:index-body>` directly rather than walking headings or marks to recompute page numbers. Inside `<text:index-body>`, an optional `<text:index-title>` wraps heading paragraphs ahead of the generated rows, while `@text:protected` on the index container or title block guards against accidental editing while keeping text selectable and printable.

For tables of contents, `<text:table-of-content-source>` configures collection depth and scope: `@text:outline-level` caps heading depth (`1` through `10`), `@text:use-outline-level` (default `true`) harvests outline headings, `@text:use-index-marks` includes `<text:toc-mark>` entries, and `@text:use-index-source-styles` pulls custom style mappings. `@text:index-scope` restricts entries to the enclosing level-1 `chapter` or covers the full `document`, and `@text:relative-tab-stop-position` chooses whether tab stops measure from paragraph left indent (`true`) or column left margin (`false`).

Each outline depth maps to a `<text:table-of-content-entry-template>` carrying `@text:outline-level` and `@text:style-name`. Its child tokens order the generated row components: `<text:index-entry-chapter>`, `<text:index-entry-text>`, `<text:index-entry-span>`, `<text:index-entry-page-number>`, `<text:index-entry-tab-stop>` (with `@style:type` `left`/`right`, `@style:leader-char`, and `@style:position`), plus `<text:index-entry-link-start>` and `<text:index-entry-link-end>` brackets that materialize as `<text:a>` hyperlinks.

## Index marks and caption or object indexes

Point and range index markers live inline inside document paragraphs:

- **TOC and user marks:** empty `<text:toc-mark>` (`@text:string-value`, `@text:outline-level`) or paired `<text:toc-mark-start>` / `<text:toc-mark-end>` (`@text:id`, `@text:outline-level`) insert ad-hoc TOC items, while `<text:user-index-mark>` and `<text:user-index-mark-start>` / `<text:user-index-mark-end>` target a custom index via `@text:index-name` and `@text:outline-level`. `<text:index-source-styles>` (`@text:outline-level`) nests `<text:index-source-style>` (`@text:style-name`) entries to map custom paragraph styles into TOC or user-index levels.
- **Alphabetical index marks:** `<text:alphabetical-index-mark>` or paired `<text:alphabetical-index-mark-start>` / `<text:alphabetical-index-mark-end>` (`@text:id`) carry `@text:key1` / `@text:key2` group keys, `@text:string-value-phonetic` sort readings, and `@text:main-entry` emphasis flags. `<text:alphabetical-index-source>` controls collation via `@text:ignore-case`, `@text:combine-entries`, `@text:combine-entries-with-dash`, `@text:combine-entries-with-pp`, and `@text:alphabetical-separators`.
- **Caption and object catalogs:** `<text:illustration-index-source>` and `<text:table-index-source>` filter numbered captions using `@text:caption-sequence-name` and format labels via `@text:caption-sequence-format` (`text`, `category-and-value`, or `caption`). `<text:object-index-source>` includes embedded frames using boolean flags `@text:use-chart-objects`, `@text:use-draw-objects`, `@text:use-math-objects`, `@text:use-spreadsheet-objects`, and `@text:use-other-objects`.

## Bibliography citations and styles.xml configuration

Inline citations use `<text:bibliography-mark>`, whose element text holds the visible citation string directly alongside metadata attributes (`@text:identifier`, `@text:author`, `@text:title`, `@text:year`, `@text:isbn`, `@text:url`, and related bibliographic fields). `@text:bibliography-type` takes 22 BibTeX-derived entry types grouped across five categories:

- **Books and chapters:** `book`, `booklet`, `inbook`, `incollection`, `manual`
- **Periodicals and proceedings:** `article`, `journal`, `conference`, `inproceedings`, `proceedings`
- **Theses and reports:** `mastersthesis`, `phdthesis`, `techreport`, `unpublished`
- **Electronic and general:** `www`, `email`, `misc`
- **User-defined slots:** `custom1`, `custom2`, `custom3`, `custom4`, `custom5`

Global citation formatting sits in `styles.xml` under `<office:styles>/<text:bibliography-configuration>`. `@text:prefix` and `@text:suffix` frame inline citation text, while `@text:numbered-entries` switches between sequential numbers and `@text:identifier` labels. When `@text:sort-by-position` is true, entries follow document order; otherwise child `<text:sort-key>` elements (`@text:key`, `@text:sort-ascending`) sort bibliography rows according to `@fo:language` and `@fo:country`.

## Tracked format changes and spreadsheet table revisions

In ODF Text, `<text:format-change>` sits inside `<text:tracked-changes>/<text:changed-region>` alongside `office:change-info` to record formatting-only edits where body text is unchanged, linked to `<text:change-start>` and `<text:change-end>` markers via `@text:change-id`. Unlike OOXML `w:rPrChange`, ODF 1.3 does not embed a full snapshot of the prior property set inside `<text:format-change>`.

In ODF Spreadsheets, worksheet revision history lives under `<table:tracked-changes>`. Child actions capture `<table:cell-content-change>` (with `<table:previous>` preserving the overwritten cell value or formula), structural `<table:insertion>` and `<table:deletion>` for rows, columns, or tables, and `<table:movement>` for relocated ranges, while `<table:dependences>` and `<table:deletions>` link dependent revision IDs and superseded edits for ordered replay.

## Viewer checklist

- Render `<text:index-body>` paragraphs and any `<text:index-title>` verbatim instead of regenerating entries from headings.
- Preserve `<text:a>` hyperlink runs inside materialized TOC and index entries.
- Display inline `<text:bibliography-mark>` element character text for citations.
- Treat `<text:format-change>` regions and paired change markers as metadata-only in final view.
- Ignore `<table:tracked-changes>` history when displaying current spreadsheet cell values.
