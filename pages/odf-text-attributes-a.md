---
id: "odf/text-attributes-a"
title: "ODF text attributes A (ODF 1.4 Part 3 §19.755–§19.832)"
format: "ODF 1.4 Schema"
elements: ["text:page-variable-set","text:page-variable-get","draw:frame","office:annotation","text:bibliography-mark","text:alphabetical-index-source","text:alphabetical-index-mark","text:change-start","text:change-end","text:changed-region","text:conditional-text","text:hidden-paragraph","text:hidden-text","text:section","text:chapter","text:expression","text:file-name","text:list","text:list-style","text:h","text:p","text:span","text:database-display","text:notes-configuration","text:note-citation","text:label","text:drop-down","text:measure","text:illustration-index-source","text:table-index-source","text:user-index-source"]
facts: ["odf.textAttributesA.hostMap","odf.textAttributesA.pageVariablesAndShapeAnchors","odf.textAttributesA.bibliographyMarksAndTemplates","odf.textAttributesA.alphabeticalIndexSourceFlags","odf.textAttributesA.changeTrackingAndElementIds","odf.textAttributesA.conditionsAndHiddenContent","odf.textAttributesA.displayAttributeByHost","odf.textAttributesA.listsBulletsAndParagraphStyles","odf.textAttributesA.fieldsDatesDatabaseAndDde","odf.textAttributesA.indexScopesCaptionsAndConfiguration","odf.textAttributesA.notesLabelsMeasureAndInputs","odf.textAttributesA.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF text attributes A (text:active–text:label)

**What a viewer does with it:** route each `text:*` attribute in §19.755–§19.832 by its host, then apply page-variable and shape anchoring, bibliography metadata, alphabetical-index generation flags, change-tracking ids, conditional fields, host-specific `text:display` tokens, list continuation, database and DDE links, and note or drop-down chrome.

## Concepts

Part 3 §19.755–§19.832 opens the `text:` attribute vocabulary. Shared names change with the host: `text:display` lists chapter modes on `text:chapter` but formula/value pairs on expression fields; `text:condition` is a namespaced formula string on hidden content, database navigation, and sections. Datatypes come from §18.2 and §18.3.x (`boolean`, `string`, `IDREF`, `styleNameRef`, `styleNameRefs`, `dateOrDateTime`, `duration`, `character`, `percent`).

## Page variables and shape anchors

`text:active` on `text:page-variable-set` is `boolean`, default `false`; active variables increment each page and inactive ones suppress `text:page-variable-get` output. `text:page-adjust` on the same element is an `integer` added to the current page number before the field in document order. `text:anchor-page-number` (`positiveInteger`) and `text:anchor-type` (`as-char`, `char`, `frame`, `page`, `paragraph`) bind drawing shapes in text documents; missing anchor information defaults to `paragraph`, and the element attribute overrides the homonymous graphic property.

## Bibliography marks and templates

String metadata on `text:bibliography-mark` covers address, author, title, custom fields, identifiers, and similar keys through `text:year`. `text:bibliography-type` on marks and entry templates closes over article, book, thesis, www, and related tokens. `text:bibliography-data-field` on `text:index-entry-bibliography` and `text:key` on `text:sort-key` share the same field-name enumeration for display and sorting.

## Alphabetical index sources

On `text:alphabetical-index-source`, `text:combine-entries` defaults `true`, `text:combine-entries-with-dash` defaults `false`, and `text:combine-entries-with-pp` defaults `true`. `text:alphabetical-separators`, `text:capitalize-entries`, `text:comma-separated`, `text:ignore-case`, and `text:use-keys-as-entries` default `false`. Marks carry `text:key1`, optional `text:key2`, phonetic keys, `text:string-value`, `text:main-entry`, and `text:main-entry-style-name` on the source.

## Change tracking and element ids

`text:change-id` (`IDREF`) links `text:change`, `text:change-start`, and `text:change-end` to `text:changed-region`. `text:id` pairs alphabetical, TOC, and user-index marks and names `text:note` targets for references. Deprecated `text:id` on headings, paragraphs, and changed regions must match `xml:id` when both appear.

## Conditions and hidden content

`text:condition` values use an optional namespace prefix, colon, and formula; a missing prefix selects the OpenFormula 1.2 formula namespace. Hidden paragraphs and text evaluate boolean expressions; sections require `text:condition` when `text:display` is `condition`. `text:conditional-text` exposes `text:current-value` plus `text:string-value-if-true` and `text:string-value-if-false`. Database next and row-select fields optionally gate row advances on the expression.

## Display by host

Chapter fields accept `name`, `number`, `number-and-name`, `plain-number`, and `plain-number-and-name`. Expression, table-formula, variable-get, and user-field-get fields choose `formula` or `value`; file-name and template-name fields choose path and name slices. Sections use `true`, `none`, or `condition`. User-field and variable input/set fields may hide content with `none`.

## Lists, bullets, and paragraph styles

`text:bullet-char` (`character`) and `text:bullet-relative-size` (`percent`) style bullets. `text:consecutive-numbering` on `text:list-style` defaults `false`. `text:continue-list` (`IDREF`) overrides `text:continue-numbering` on `text:list`. `text:class-names` stacks paragraph or text styles after `text:style-name`; `text:cond-style-name` records conditional paragraph styles. `text:is-list-header` on `text:h` suppresses numbering. `text:c` on `text:s` counts spaces, defaulting to one.

## Fields, dates, database, and DDE

`text:database-name` and `text:column-name` identify database selections. `text:date-value` (`dateOrDateTime`) defaults to the current date when omitted; `text:date-adjust` shifts date fields. `text:connection-name` names DDE links; `text:filter-name` on section sources is implementation-dependent. `text:formula` on expressions, sequences, table formulas, and variable declarations uses a prefixed formula string. `text:fixed` freezes metadata and sender field values. Deprecated `text:global` on `office:text` defaults `false`.

## Index scope, captions, and configuration

`text:index-scope` is `document` (default) or `chapter`. Caption indexes require `text:caption-sequence-name` when `text:use-caption` is true and format hits via `text:caption-sequence-format`. `text:display-levels` defaults `1`; `text:display-outline-level` prefixes sequence numbers by chapter. Notes configuration sets `text:footnotes-position`, citation styles, `text:default-style-name`, and line-number `text:increment`. Line numbering honors `text:count-empty-lines` (default `true`) and `text:count-in-text-boxes` (default `false`).

## Notes, labels, and measure fields

`text:label` on `text:note-citation` overrides the visible citation label. Drop-down `text:label` entries use `text:current-selected` (default `false`) and `text:value`. `text:kind` on `text:measure` is `value`, `unit`, or `gap`. `text:description` prompts variable, user-field, text-input, and placeholder fields. `text:index-name` ties user-index marks to sources.

## Viewer checklist

- Dispatch each `text:*` token by host before reading datatype or defaults.
- Default `text:anchor-type` to `paragraph` when neither element nor inherited graphic property supplies a value.
- Parse unprefixed `text:condition` as OpenFormula 1.2.
- Join change markup through `text:change-id` and pair marks by shared `text:id`.
- Apply `text:style-name` before `text:class-names` stacks.
- Honor `text:continue-list` before `text:continue-numbering`.
- Treat missing `text:date-value` as the current date unless `text:fixed` is true.
- Pick `text:display` tokens from the host-specific table.
- Merge alphabetical duplicates only when `text:combine-entries` is true.
- Detect caption paragraphs using `text:caption-sequence-name`.