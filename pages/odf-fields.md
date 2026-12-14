---
id: "odf/fields"
title: "ODF fields"
format: "OpenDocument Text"
elements: ["text:page-number","text:page-count","text:page-continuation","text:sequence","text:sequence-decl","text:date","text:time","text:user-field-get","text:variable-set","text:reference-ref","text:table-of-content"]
facts: ["odf.field.simple","odf.field.sequence","odf.field.sequence-decl","odf.field.user","odf.field.nesting","odf.field.viewer","odf.field.pagination","odf.field.dateTimeAndDocMeta","odf.field.crossReferences","odf.field.variablesAndExpressions","odf.field.tableOfContentBody","odf.field.fixedAttribute"]
tests: ["corpus/odt/t08-fldSimple.odt","corpus/odt/t10-complex-nested-field.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF fields

**What a viewer does with it:** display the cached text stored directly inside ODF field elements (and materialized `text:index-body` TOC blocks), or substitute evaluated pagination, metadata, sequence, variable, and cross-reference values when layout and declaration state are actively resolved.

## Pagination, date/time, metadata, and `text:fixed`

Simple field elements store cached display text directly inside the element (for example `<text:page-number>1</text:page-number>`), allowing read-only viewers to render text without treating fields as zero-width. Pagination elements include `text:page-number` (`@text:select-page` `'previous'|'current'|'next'`, `@text:page-adjust` integer offset, `@style:num-format` `'1'|'i'|'I'|'a'|'A'`, `@text:fixed`), `text:page-count` (`@style:num-format`, `@style:num-letter-sync`), and `text:page-continuation` (renders `@text:string-value` or element text only when `@text:select-page` `'previous'|'next'` resolves to an existing page).

Temporal fields `text:date` (`@text:date-value` ISO 8601, `@text:date-adjust` duration) and `text:time` (`@text:time-value`, `@text:time-adjust`) share `@style:data-style-name` and `@text:fixed`, while document-metadata fields (`text:title`, `text:subject`, `text:description`, `text:keywords`, `text:initial-creator`, `text:author-name`, `text:file-name`) mirror `meta.xml` (`dc:title`, `dc:subject`, `dc:description`, `meta:keyword`, `meta:initial-creator`, `dc:creator`). Setting `text:fixed="true"` freezes a field's stored value across open/save refresh (analogous to OOXML `@w:fldLock="1"`).

## Sequences, variables, expressions, and cross-references

`text:sequence-decls/text:sequence-decl` names countable sequences (`@text:name`, optional `@text:display-outline-level`); each `text:sequence` references `@text:name` (with optional `@text:formula` and `@style:num-format`) to increment and format that counter. User fields (`text:user-field-get[@text:name]`) read document-wide values from `text:user-field-decls/text:user-field-decl` (whereas `text:user-defined` reads `office:meta`), while flow-scoped variables declare `office:text/text:variable-decls/text:variable-decl[@text:name, @office:value-type]`, mutate at document position via `text:variable-set` (`@text:display="none"` hides inline output), read via `text:variable-get`, and compute formulas via `text:expression[@text:formula, @office:value-type, @office:value, @style:data-style-name]`.

Cross-references (`text:reference-ref`, `text:bookmark-ref`, `text:note-ref`) target point `text:reference-mark` or range `text:reference-mark-start`/`end` (by `@text:name`/`@text:ref-name`), bookmarks, and footnotes/endnotes using `@text:reference-format` (`page` default, `chapter`, `direction`, `text`, `caption`, `category-and-value`, `value`, `number`, `number-no-superior`, `number-all-superior`).

## Nesting and tables of contents

Fields sit inside paragraphs and styled `text:span` wrappers, keeping independent names and formats. Tables of contents (`text:table-of-content`) pair configuration in `text:table-of-content-source` (`@text:outline-level`, index marks, styles, `text:table-of-content-entry-template`) with cached materialized rendering inside `text:index-body` (optional `text:index-title`, formatted TOC paragraphs, tab leaders, page numbers, and `text:a` links) so static viewers render TOCs without repaginating.

## Viewer checklist

- Read cached character data inside field elements and `text:index-body` when no evaluator runs; do not treat fields as zero-width.
- Substitute live values only when layout, pagination, or variable declarations are actively resolved, honoring `text:fixed="true"`.
- Maintain independent counters per sequence name and position-ordered updates for `text:variable-set`.
