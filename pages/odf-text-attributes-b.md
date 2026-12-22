---
id: "odf/text-attributes-b"
title: "ODF text attributes B (ODF 1.4 Part 3 §19.833–§19.909)"
format: "ODF 1.4 Schema"
elements: ["style:list-level-label-alignment","text:list-level-style-number","text:numbered-paragraph","text:bookmark","text:section","text:h","text:list-item","text:notes-configuration","text:linenumbering-configuration","text:note","text:bookmark-ref","text:note-ref","text:reference-ref","text:sequence-ref","text:page-number","text:sequence-decl","text:bibliography-configuration","text:a","text:list","text:database-display","text:tracked-changes","office:text","text:table-of-content-source","text:object-index-source","text:user-index-source","text:bibliography-mark"]
facts: ["odf.textAttributesB.hostMap","odf.textAttributesB.listLabelAlignmentAndLevels","odf.textAttributesB.textNameByHost","odf.textAttributesB.outlineLevelNumberingAndRestart","odf.textAttributesB.lineNumberingNotesAndBibliographyDisplay","odf.textAttributesB.sectionProtectionAndKeys","odf.textAttributesB.referencesRefNameAndFormat","odf.textAttributesB.pageNumbersSequencesAndCaptions","odf.textAttributesB.bibliographySortAndIndexTabStops","odf.textAttributesB.stringValuesConditionalAndMarks","odf.textAttributesB.styleNameHyperlinksAndOverrides","odf.textAttributesB.databaseTimeTrackAndIndexSources","odf.textAttributesB.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF text attributes B (text:label-followed-by–text:year)

**What a viewer does with it:** finish the `text:` attribute vocabulary through `text:year` before `xforms:*` begins at §19.910. Apply list label alignment, cross-reference names, outline and restart numbering, line numbering and bibliography cite chrome, section protection, reference formats, page and sequence fields, sort and tab-stop rules, style-name families, database and time fields, index-source flags, and tracked-changes defaults.

## Concepts

Part 3 §19.833–§19.909 completes `text:*` names on structure, generated indexes, fields, and configuration elements. `text:name` is a plain string on bookmarks and indexes but a `variableName` on sequences and variables. `text:outline-level` is a heading level on `text:h`, a template key on entry templates, and a scope limit on table-of-content sources.

## List label alignment and levels

`text:label-followed-by` on `style:list-level-label-alignment` is `listtab`, `space`, or `nothing`. `text:list-tab-stop-position` (`length`) applies only when the label is followed by a tab and may defer to the next tab stop near the label. `text:level` (`positiveInteger`) targets list and outline styles; numbered paragraphs default to level `1`. Deprecated `text:list-id` groups numbered-paragraph counters.

## Names by host

Bookmarks, reference marks, sections, and indexes use string `text:name` values with paired start/end uniqueness. Sequences, variables, and user fields use `variableName` declarations referenced by get and input fields. `text:user-defined` names must match `meta:user-defined` metadata names.

## Outline level and restart numbering

`text:outline-level` on `text:h` defaults to level `1` when omitted. Table-of-content sources optionally cap collected heading levels. `text:restart-numbering` on headings defaults `false`. `text:start-value` restarts headings, list items, numbered list levels, outline styles, and note numbering (default `1`). `text:start-numbering-at` on notes configuration is `document`, `chapter`, or `page`.

## Line numbering, notes, and bibliography display

Line numbering toggles with `text:number-lines` (default `true`), places numbers via `text:number-position` (default `left`), offsets with `text:offset`, and optionally restarts each page. `text:note-class` is `footnote` or `endnote`. Bibliography configuration uses `text:numbered-entries` (default `false`), plus `text:prefix` and `text:suffix` around inline cites. Remaining bibliography-mark strings through `text:year` are plain metadata.

## Section protection

`text:protected` locks sections and generated indexes at the UI layer. `text:protection-key` carries digest material with UTF-8 passwords; `text:protection-key-digest-algorithm` (`anyIRI`) names the procedure, defaulting to the W3C XML-DSig SHA-1 identifier while requiring SHA-256 support and preferring SHA-256 for producers. `text:master-page-name` (`styleNameRef`) formats note pages or explicit `text:page` breaks.

## References and reference formats

`text:ref-name` targets bookmarks, notes (`text:id`), reference marks, or sequence fields. `text:reference-format` defaults to `page` and adds `chapter`, `direction`, `text`, list-label `number` variants, and sequence-specific `caption`, `category-and-value`, and `value` tokens where supported.

## Page numbers, sequences, and captions

`text:page-adjust` adds to the current or selected page number and hides the field when the page does not exist. `text:select-page` chooses previous, current, or next pages, or drives continuation text. `text:separation-character` (default FULL STOP) separates chapter-prefixed sequence levels when `text:display-outline-level` is non-zero. `text:placeholder-type` classifies placeholder content. `text:section-name` narrows linked sections. `text:use-caption` defaults `true` on illustration and table index sources.

## Bibliography sort and index tab stops

`text:sort-algorithm` names locale sorts on alphabetical and bibliography configuration. `text:sort-ascending` on sort keys defaults `true`. `text:sort-by-position` on bibliography configuration defaults `true`; `false` keeps document order. `text:relative-tab-stop-position` defaults `true`, measuring index tab stops from the paragraph indent instead of the margin.

## String values and conditional display

`text:string-value` supplies visible text for TOC, user-index, alphabetical marks, continuation lines, and hidden text fallbacks. `text:string-value-if-true` and `text:string-value-if-false` branch conditional text. `text:row-number` selects database rows when a row-select condition passes.

## Style names, hyperlinks, and overrides

`text:style-name` (`styleNameRef`) must match the host style family across paragraphs, indexes, lists, ruby, sections, and links. Lists inherit missing styles from context or defaults. `text:visited-style-name` styles visited `text:a` links. `text:style-override` swaps list styles per `text:list-item`. `text:tab-ref` hints tab-stop indices for `text:tab` elements.

## Database, time, tracking, and index sources

Database fields pair `text:table-name` with `text:table-type` (`table`, `query`, `command`). `text:time-value` defaults to the current time; `text:time-adjust` shifts times in whole minutes. `text:track-changes` on `text:tracked-changes` defaults `true`. Table-of-content sources default `text:use-outline-level` to true; user-index sources default `text:use-index-marks` and `text:use-index-source-styles` to false. Object-index `text:use-*` flags default false for each embedded type. `text:use-soft-page-breaks` on `office:text` declares stored soft page breaks. `text:value` on `text:label` carries drop-down text; on `text:database-row-number` it stores the current row index.

## Viewer checklist

- Apply `text:list-tab-stop-position` only when `text:label-followed-by` is `listtab`.
- Match bookmark, reference, and mark pairs through `text:name` or `text:id`.
- Default missing heading `text:outline-level` to `1` and note `text:start-value` to `1`.
- Authenticate with `text:protection-key` before clearing `text:protected` content.
- Default `text:reference-format` to `page`.
- Combine `text:select-page` and `text:page-adjust` to skip nonexistent pages.
- Resolve `text:style-name` against the host style family.
- Keep bibliography document order when `text:sort-by-position` is false.
- Include index objects only when the corresponding `text:use-*` flag is true.
- Treat `text:use-soft-page-breaks` false as a signal that soft breaks may be absent or stale.