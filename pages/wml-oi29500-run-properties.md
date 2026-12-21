---
id: "wml/oi29500-run-properties"
title: "WordprocessingML run properties: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:b","w:bCs","w:bdo","w:bdr","w:color","w:cs","w:dir","w:eastAsianLayout","w:effect","w:emboss","w:fitText","w:highlight","w:i","w:iCs","w:imprint","w:kern","w:lang","w:noProof","w:oMath","w:r","w:rFonts","w:rPr","w:rStyle","w:rtl","w:shadow","w:shd","w:smallCaps","w:spacing","w:specVanish","w:sz","w:szCs","w:u","w:webHidden"]
facts: ["wml.oi29500Run.scriptPropertyRouting","wml.oi29500Run.bdoDirOMath","wml.oi29500Run.themeTintWins","wml.oi29500Run.colorThemeMath","wml.oi29500Run.eastAsianLayout","wml.oi29500Run.visualEffects","wml.oi29500Run.embossImprintShadow","wml.oi29500Run.fitText","wml.oi29500Run.kernAndSpacing","wml.oi29500Run.noProofHyphenation","wml.oi29500Run.oMathParaMark","wml.oi29500Run.runMustBeInParagraph","wml.oi29500Run.rFontsSlotSelection","wml.oi29500Run.rFontsDefaultsHierarchy","wml.oi29500Run.rStyle","wml.oi29500Run.specVanish","wml.oi29500Run.webHidden","wml.oi29500Run.crossReferenceOnly"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML run properties

**What a viewer does with it:** resolve bold, italic, size, fonts, colour, and East Asian typography with Word's run-property rules, which often key off `cs`/`rtl` rather than glyph script.

## Complex versus non-complex pairs

A run is complex-script when `cs` or `rtl` is set, otherwise non-complex. `b`, `i`, and `sz` apply only in the non-complex case; `bCs`, `iCs`, `szCs`, and the bidi language apply only in the complex-script case. `bdo` and `dir` may appear under `oMath`.

## Colour, underline, and theme channels

On `bdr`, `color`, and `u`, `themeTint` beats `themeShade` when both are present. A bare underline walks the style chain, then uses colour `auto` and no line.

Ordinary run colour maps the theme RGB triple to HSL (channels on 0..1), adjusts lightness by the shade or tint percentage, and converts back. That path is not the procedure in other colour subclauses. On a frameset splitter, Word instead builds RGB from `themeTint` as red (255 if omitted), `themeShade` as green (255 if omitted), and blue `0`.

## East Asian layout, effects, and exclusivity

Horizontal-in-vertical text rotates 90 degrees counterclockwise. `vertCompress` is ignored. The whole `eastAsianLayout` element is dropped when `fitText` is also on the parent paragraph, when `combine` is on (`vert` is skipped), on numbering-level run properties, in OMML, or when run bidi direction does not match the paragraph.

`blinkBackground`, `shimmer`, and `sparkle` paint behind glyphs. Shadows sit down and to the right even in RTL. Small caps shrink a little, not by a fixed two points. Word also forbids pairing `emboss` or `imprint` with `shadow`.

## Fit text, kerning, proofing, and structure

`fitText` is skipped in OMML math, in structured document tags, and on direction mismatch. A missing `id` is `0`, and adjacent `id` 0 runs share one group. Widths stay in 0..31680 twips. When `fitText` is present, tracking and East Asian layout are dropped.

`kern` val is an unsignedInt in 0..3277. Character spacing is clamped to ±31680 twips and is ignored beside `fitText`. `noProof` also turns off hyphenation. The `oMath` run flag is honoured only on the paragraph-mark `rPr`. A `w:r` with no paragraph ancestor will not open.

## Font slots

Face names on `ascii`, `hAnsi`, `cs`, and `eastAsia` must be shorter than 32 characters. All four slots default to Times New Roman. Inside one `rFonts` element, an explicit slot and its theme twin still suppress each other; across the style chain, whichever of a pair appears later replaces both earlier values of that pair.

Slot choice: if `cs` or `rtl` is set, always the complex-script face. Else if the East Asian face is Times New Roman and the ascii and hAnsi faces match, use ascii. Else a Unicode-block table, with unlisted code points on hAnsi. Basic Latin, Hebrew, Arabic (including presentation forms), Syriac, and Thaana use ascii. Hangul, CJK ideographs and punctuation, kana, Yi, surrogates, and halfwidth forms use the East Asian face. Many symbol and punctuation ranges switch to East Asian only when `hint` is `eastAsia`. Latin-1 / Extended / IPA have further Chinese-language and charset (Chinese5, GB2312) exceptions.

`rStyle` applies to the parent run, not the paragraph, and `val` is at most 253 characters.

## Hidden text

`specVanish` does nothing unless `vanish` is also on. `webHidden` inside a character style is ignored; if it appears only on previous run properties, Word copies it onto the live run at save time.

## Viewer checklist

- Route bold, italic, size, and bidi language from `cs`/`rtl`.
- Prefer `themeTint` over `themeShade`; default a bare `u` to auto colour and no line.
- Select `rFonts` with the cs/rtl override, then the Times New Roman shortcut, then the block table.
- Drop `eastAsianLayout` under `fitText`, math, numbering, or direction mismatch.
- Require a paragraph ancestor for every `w:r`.
