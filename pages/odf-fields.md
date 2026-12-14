---
id: "odf/fields"
title: "ODF fields"
format: "OpenDocument Text"
elements: ["text:page-number","text:sequence","text:date","text:user-field-get"]
facts: ["odf.field.simple","odf.field.sequence","odf.field.sequence-decl","odf.field.user","odf.field.nesting","odf.field.viewer"]
tests: ["corpus/odt/t08-fldSimple.odt","corpus/odt/t10-complex-nested-field.odt"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF fields

**What a viewer does with it:** display the cached text stored inside field elements, or substitute live values from layout state and declarations when evaluating fields.

## Built-in fields

Elements such as `text:page-number`, `text:page-count`, `text:date`, `text:time`, `text:file-name`, `text:initial-creator`, and `text:creation-date` carry cached display text directly inside the element (for example `<text:page-number>1</text:page-number>`). When layout or metadata evaluation is absent, a read-only viewer displays that cached element text instead of treating the element as empty.

## Sequences

`text:sequence-decl` names countable sequences (with optional `text:display-outline-level`). Each `text:sequence` references a `text:name` (plus optional `text:formula` and `style:num-format`) to increment and render that counter.

## User fields

`text:user-field-get` reads a named variable declared by `<text:user-field-decl>` inside `<text:user-field-decls>` (whereas `<text:user-defined>` reads `office:meta`).

## Nesting

Fields appear inside paragraphs and may sit inside styled `text:span` wrappers; nested fields keep independent names and formats.

## Viewer checklist

- Read cached character data inside field elements when no evaluator runs; do not treat fields as zero-width.
- Substitute evaluated values only when layout or variable declarations are actively resolved.
- Maintain independent counters per sequence name.
