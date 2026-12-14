---
id: "wml/fields"
title: "Word fields"
format: "OOXML WordprocessingML"
elements: ["w:fldSimple","w:fldChar","w:instrText"]
facts: ["wml.fldSimple","wml.fldChar.kinds","wml.complexField.shape","wml.instrText.attrs","wml.field.nesting","wml.field.viewer.simple","wml.field.viewer.complex","wml.field.locked"]
tests: ["corpus/docx/t08-fldSimple.docx","corpus/docx/t10-complex-nested-field.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word fields

**What a viewer does with it:** show the cached result users see after a field updates, unless the UI explicitly exposes field codes.

## Simple fields

`w:fldSimple` carries a `w:instr` instruction string plus optional result content (runs, paragraphs, or nested simple fields). A read-only viewer renders the stored child content and treats `w:instr` as opaque metadata when no field evaluator runs.

## Complex fields

Complex fields thread through runs using `w:fldChar` (`w:fldCharType` values `begin`, `separate`, `end`):

1. `w:fldChar` with `w:fldCharType="begin"`
2. Instruction text in `w:instrText` (with optional `xml:space`) and other runs until a `separate` marker
3. Displayable result runs until an `end` marker

For normal reading view, suppress instruction text between `begin` and `separate`, then emit result runs between `separate` and `end`.

## Nesting

Simple fields may nest inside other simple fields or inside complex field results, and complex fields can nest inside instruction or result spans. Walk each wrapper and delimiter stack in document order so cached text is kept and inner instructions remain hidden.

## Locked fields

`w:fldLock` is an on-off attribute on `w:fldChar` or `w:fldSimple` (not a `w:rPr` child) that freezes field updates. Viewers still read the stored cached result; Word-specific update rules need confirmation (`wml.field.locked`).

## Viewer checklist

- Never skip `w:fldSimple` or `w:fldChar` wrappers when extracting text.
- Track field delimiter depth so nested instructions between `begin` and `separate` stay suppressed.
- Default to cached result content when no field engine is available.
