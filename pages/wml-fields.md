---
id: "wml/fields"
title: "Word fields"
format: "OOXML WordprocessingML"
elements: ["w:fldSimple","w:fldChar","w:instrText","w:delInstrText","w:hyperlink","w:updateFields"]
facts: ["wml.fldSimple","wml.fldChar.kinds","wml.complexField.shape","wml.instrText.attrs","wml.field.nesting","wml.field.viewer.simple","wml.field.viewer.complex","wml.field.locked","wml.field.dirtyAndSimpleVsComplex","wml.field.instructionSyntax","wml.field.commonCatalog","wml.field.nestedStackAndFormatSwitches","wml.field.updateFieldsSetting"]
tests: ["corpus/docx/t08-fldSimple.docx","corpus/docx/t10-complex-nested-field.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word fields

**What a viewer does with it:** show the cached field result users see after a field updates—even when `w:updateFields` is true or a field is marked `@w:dirty`—while keeping instruction spans suppressed unless field codes are explicitly displayed.

## Simple fields vs complex fields

`w:fldSimple` is an inline, single-paragraph wrapper carrying required `@w:instr` plus optional `ST_OnOff` `@w:fldLock` and `@w:dirty`. Its result content repeats zero or more inline items from `w:r`, `w:hyperlink`, and nested `w:fldSimple` (never block paragraphs). Without a field evaluator, treat `@w:instr` as opaque metadata and render its child result runs directly.

Complex fields form a run-delimited state machine (`w:fldChar/@w:fldCharType` values `begin`, optional `separate`, `end`) that can span multiple paragraphs, tables, and rich blocks:

1. `w:fldChar` with `w:fldCharType="begin"` (optionally carrying `@w:fldLock` and `@w:dirty`)
2. Instruction runs (`w:instrText` with optional `xml:space`, or `w:delInstrText`, plus other run content) up to `separate`
3. Displayable result runs between `separate` and `end`

Fields with no displayable output (such as `TC`, `XE`, `SET`, or `RD`) omit the `separate` marker and transition directly from `begin` + `w:instrText` to `end`. In reading/print view, suppress instruction spans between `begin` and `separate` and emit result spans between `separate` and `end`.

## Instruction grammar, switches, and common fields

Field instructions follow `FIELDNAME [Arguments] [Switches]` (or `= Expression [Switches]` for formula fields), wrapping multi-word arguments in double quotes with `\"` escapes and formatting output via `\@` (date/time picture), `\#` (numeric picture), and `\*` general switches. When recalculating, `\* MERGEFORMAT` preserves prior result run formatting chunk-by-chunk, whereas `\* CHARFORMAT` applies the `w:rPr` of the first non-whitespace instruction character across the entire result. Common field names include pagination/time (`PAGE`, `NUMPAGES`, `SECTIONPAGES`, `DATE`, `TIME`, `CREATEDATE`, `SAVEDATE`), navigation/refs (`TOC`, `REF`, `PAGEREF`, `NOTEREF`, `STYLEREF`, `HYPERLINK`), and numbering/merge/logic (`SEQ`, `MERGEFIELD`, `IF`, `DOCPROPERTY`, `DOCVARIABLE`, `FILENAME`, `AUTHOR`, `TITLE`).

## Nesting, locking, and document update settings

Simple fields can nest inside other simple fields or inside complex field results, and complex fields can nest arbitrarily inside both instruction runs (e.g., `IF` comparing a nested `MERGEFIELD`) and result runs. Parsers maintain a LIFO stack of open `begin` markers so each `separate` and `end` binds to the innermost active field. `w:fldLock` is an `ST_OnOff` attribute on `w:fldChar` or `w:fldSimple` (not a `w:rPr` child) that freezes field updates while leaving cached results readable; in `word/settings.xml`, `w:settings/w:updateFields/@w:val` defaults to `false` (when true, editing consumers recalculate unlocked fields on open, while read-only viewers still display cached result runs as fallback).

## Viewer checklist

- Never drop `w:fldSimple` or `w:fldChar` wrappers when extracting text.
- Maintain a LIFO stack of complex `begin`/`separate`/`end` markers so nested instructions stay suppressed.
- Default to stored cached result content when no field/layout engine runs, noting that pagination or `TOC` cached values may be placeholders when `@w:dirty` or `w:updateFields` is set.
