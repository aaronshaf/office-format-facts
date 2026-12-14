---
id: "wml/fields"
title: "Word fields"
format: "OOXML WordprocessingML"
elements: ["w:fldSimple","w:fldChar","w:instrText"]
facts: ["wml.fldSimple","wml.complexField.shape","wml.field.nesting"]
tests: ["corpus/docx/t08-fldSimple.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word fields

**What a viewer does with it:** show the cached result users see after a field updates, unless the UI explicitly exposes field codes.

## Simple fields

`w:fldSimple` carries a `w:instr` instruction string plus optional result content (runs, paragraphs, or nested simple fields). A read-only viewer can render the child content and treat the instruction as metadata.

## Complex fields

Complex fields thread through runs:

1. `w:fldChar` with type `begin`
2. Instruction text in `w:instrText` (and other runs) until a `separate` marker
3. Displayable result runs until an `end` marker

For normal reading view, hide instruction text between `begin` and `separate`, then show the result between `separate` and `end`.

## Nesting

Simple fields may nest inside other simple fields or inside complex field results. Walk each wrapper in document order so text is not dropped.

## Locked fields

`w:fldLock` marks a field frozen. Layout should still use the stored result; Word-specific update rules need confirmation (`wml.field.locked`).

## Viewer checklist

- Never skip `w:fldSimple` or `w:fldChar` wrappers when extracting text.
- Default to cached result content when no field engine is available.
- Keep nested field boundaries intact when mapping to other formats.