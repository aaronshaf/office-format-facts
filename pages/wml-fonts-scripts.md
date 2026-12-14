---
id: "wml/fonts-scripts"
title: "Word font slots, themes, and script selection"
format: "OOXML WordprocessingML"
elements: ["w:rFonts","w:cs","w:rtl","w:font","w:sym","w:kern","w:spacing","w:w","w:position"]
facts: ["wml.rFonts.slots","wml.rFonts.theme","wml.rFonts.themePrecedence","wml.theme.fontScheme","wml.fontTable.part","wml.script.routing","wml.rPr.csFlag","wml.fonts.fallback","wml.fontTable.embedding","wml.fontTable.classification","wml.theme.scriptResolution","wml.rPr.scriptFormattingSplit","wml.font.odttfDeobfuscation","wml.sym.element","wml.rFonts.cascadeMerge","wml.fonts.metricsAndSpacing","wml.fonts.w14OpenType","wml.fonts.viewer"]
tests: ["corpus/docx/t23-fonts-scripts.docx", "corpus/docx/alloy-missing-theme.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word font slots, themes, and scripts

**What a viewer does with it:** route each Unicode code point to one of four script slots, resolve theme font schemes and script-specific run formatting, and consult `/word/fontTable.xml` for fallback metadata or embedded font streams.

## Script slots, routing, and formatting split

`w:rFonts` separates literal attributes (`w:ascii`, `w:hAnsi`, `w:eastAsia`, `w:cs`) plus `w:hint` (`default`, `eastAsia`, `cs`) from theme bindings (`w:asciiTheme`, `w:hAnsiTheme`, `w:eastAsiaTheme`, `w:cstheme`) taking `ST_Theme` values (`majorAscii`, `minorAscii`, `majorHAnsi`, `minorHAnsi`, `majorEastAsia`, `minorEastAsia`, `majorBidi`, `minorBidi`).

Per-character routing maps `U+0000..U+007F` to `ascii`, CJK ideographs/Kana/Hangul to `eastAsia`, Hebrew/Arabic/Syriac/Indic/Thai/RTL blocks to `cs`, and remaining Latin/Greek/Cyrillic/symbols to `hAnsi` unless `w:hint` or active `w:cs`/`w:rtl` toggles classify neutral/weak characters into East Asian or complex-script slots. Complex-script runs (via CS code points or active `w:cs`/`w:rtl`) read `w:bCs`, `w:iCs`, `w:szCs`, `w:lang/@w:bidi`, and `w:rFonts/@w:cs` (`@w:cstheme`), whereas Latin and East Asian runs share `w:b`, `w:i`, and `w:sz` while diverging on `w:rFonts` and `w:lang/@w:val` vs `@w:eastAsia`.

## Theme font resolution

When `/word/theme/theme1.xml` is present, a theme slot overrides its corresponding literal `w:rFonts` attribute (edge cases need Word confirmation), falling back to the literal name if no theme resolves it. Across the style hierarchy (`docDefaults`, paragraph style, run style, direct `w:rPr`), the four script slots merge independently; setting a literal slot (such as `w:ascii`) on a closer level clears an inherited theme binding (`w:asciiTheme`) for that slot unless the same element also specifies the theme attribute. Inside `a:themeElements/a:fontScheme`, `a:majorFont` and `a:minorFont` expose `a:latin/@typeface` (`ascii`/`hAnsi`), `a:ea/@typeface` (`eastAsia`), and `a:cs/@typeface` (`bidi`/`cs`). When `a:ea/@typeface` or `a:cs/@typeface` is empty, `w:settings/w:themeFontLang` (`@w:val`, `@w:eastAsia`, `@w:bidi`) maps the locale to matching ISO 15924 `a:font[@script][@typeface]` entries (`Jpan`, `Hans`, `Hant`, `Hang`, `Arab`, `Hebr`).

## `fontTable.xml`, classification, ODTTF deobfuscation, and symbols

`/word/fontTable.xml` (`w:fonts/w:font/@w:name`) supplies substitution and classification hints: `w:altName`, `w:family` (`roman|swiss|modern|script|decorative|auto`), `w:pitch` (`fixed|variable|default`), 20-hex `w:panose1`, `w:charset` (2-hex Windows byte `@w:val` or IANA `@w:characterSet`), `w:sig` (128-bit `@w:usb0..@w:usb3` and 64-bit `@w:csb0..@w:csb1`), and `w:notTrueType`. Embedded font faces (`w:embedRegular`, `w:embedBold`, `w:embedItalic`, `w:embedBoldItalic`) link via `r:id` to `/word/fonts/*` alongside `w:fontKey` and `w:subsetted`, governed by `w:embedTrueTypeFonts`, `w:embedSystemFonts`, and `w:saveSubsetFonts`.

Obfuscated ODTTF parts use content type `application/vnd.openxmlformats-officedocument.obfuscatedFont` (distinct from plain `application/x-font-ttf` or `application/x-fontdata`). Viewers deobfuscate an ODTTF stream by stripping braces and hyphens from `w:fontKey` into 16 hex bytes, reversing the 16-byte sequence (byte 15 down to 0), and XORing it over bytes `0..15` and again over bytes `16..31`; bytes at offset `32+` are untouched. Inline `<w:sym w:font="..." w:char="XXXX"/>` elements emit a single symbol glyph (commonly `F0xx` in the Private Use Area for symbol-encoded faces) without consulting `w:t` or `w:rFonts`.

## Spacing, scaling, kerning, and Word 2010+ OpenType features

Run-level typography controls include horizontal glyph scaling `w:w` (`1..600%`, default `100`), signed inter-character `w:spacing` (twips), pairwise kerning threshold `w:kern` (half-points; `0` disables), baseline shift `w:position` (signed half-points without changing font size), and `w:fitText` (`@w:val` target width in twips across runs sharing `@w:id`). Under the Word 2010 `w14:` extension namespace, `w14:ligatures` selects ligature sets, `w14:numForm` selects `default`/`lining`/`oldStyle` figures, `w14:numSpacing` selects `default`/`proportional`/`tabular` widths, `w14:stylisticSets` (`w14:styleSet/@w14:id` `1..20`) toggles OpenType `ss01`..`ss20`, and `w14:cntxtAlts` toggles `calt` contextual alternates.

## Viewer checklist

- Classify each code point into `ascii`, `hAnsi`, `eastAsia`, or `cs` and split CS formatting (`w:bCs`, `w:iCs`, `w:szCs`) accordingly.
- Prefer resolved `theme1.xml` slots (including `w:cstheme`) over literal attributes on the same `w:rFonts` element.
- Fall back via `/word/fontTable.xml` `w:altName` and `w:family` when a named typeface is unavailable locally.
