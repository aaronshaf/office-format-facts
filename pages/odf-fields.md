---
id: "odf/fields"
title: "ODF fields"
format: "OpenDocument Text"
elements: ["text:page-number","text:sequence","text:date"]
facts: ["odf.field.simple","odf.field.sequence","odf.field.viewer"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF fields

**What a viewer does with it:** substitute field elements with readable text drawn from layout state or document metadata.

## Built-in fields

Empty elements such as `text:page-number`, `text:page-count`, `text:date`, and `text:time` expand to strings. Filename and creator metadata fields read `office:meta` values when present.

## Sequences

`text:sequence-decl` in document metadata names countable sequences. Each `text:sequence` references a name (and optional formula / num-format) to render the next value in that sequence.

## User fields

`text:user-field-get` looks up a user-defined field by name from metadata.

## Nesting

Fields may appear inside styled `text:span` wrappers. Nested fields keep independent names and formats.

## Viewer checklist

- Traverse field elements; treat them as inline placeholders, not invisible nodes.
- When metadata is missing, show a neutral placeholder rather than omitting the slot.
- Maintain independent counters per sequence name.