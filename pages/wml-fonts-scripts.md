---
id: "wml/fonts-scripts"
title: "Word font slots, themes, and script selection"
format: "OOXML WordprocessingML"
elements: ["w:rFonts","w:cs","w:rtl","w:font"]
facts: ["wml.rFonts.slots","wml.rFonts.theme","wml.rFonts.themePrecedence","wml.theme.fontScheme","wml.fontTable.part","wml.script.routing","wml.rPr.csFlag","wml.fonts.fallback","wml.fonts.viewer"]
tests: ["corpus/docx/t23-fonts-scripts.docx", "corpus/docx/alloy-missing-theme.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word font slots, themes, and scripts

**What a viewer does with it:** classify each character into its Unicode script slot (`ascii`, `hAnsi`, `eastAsia`, or `cs`), prefer theme font schemes over literal slots when `/word/theme/theme1.xml` exists, and consult `/word/fontTable.xml` for fallback hints.

## Four script slots and theme precedence

`w:rFonts` separates literal attributes (`w:ascii`, `w:hAnsi`, `w:eastAsia`, `w:cs`) from theme bindings (`w:asciiTheme`, `w:hAnsiTheme`, `w:eastAsiaTheme`, `w:csTheme`). Theme attributes map to major/minor Latin, East Asian, or Bidi faces inside `a:fontScheme` of `/word/theme/theme1.xml`. When present, a theme font overrides its literal counterpart (edge cases queued for Word confirmation), falling back to the literal attribute if theme data is absent.

## Character routing and `fontTable.xml`

Viewers assign ASCII characters (`U+0000..U+007F`) to `ascii`, CJK ideographs/Kana/Hangul to `eastAsia`, complex RTL/Indic blocks to `cs`, and other characters to `hAnsi` unless `w:cs`/`w:rtl` or `w:hint` routes neutral punctuation to complex or East Asian slots. Missing local fonts fall back via `w:altName`, `w:family`, and `w:pitch` entries in `/word/fontTable.xml`.

## Viewer checklist

- Route each character range to one of the four `w:rFonts` slots before loading glyphs.
- Resolve theme slots via `theme1.xml` first, then fall back to literal `w:rFonts` names.
- Use `fontTable.xml` `w:altName`, `w:family`, and `w:pitch` when a typeface is absent on the host.
