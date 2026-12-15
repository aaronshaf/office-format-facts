---
id: "pdf/complex-scripts-cjk"
title: "PDF complex scripts, vertical CJK, combining marks, subset quirks, and color emoji"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["CIDToGIDMap","DW","DW2","W2","WMode","ToUnicode","beginbfrange","ActualText","CIDSystemInfo","MMType1","Type3","d0"]
facts: ["pdf.script.preshapedGlyphModel","pdf.script.combiningMarksZeroWidth","pdf.script.arabicKashidaAndForms","pdf.script.verticalCjkOriginShift","pdf.script.tateChuYokoAndVerticalPunct","pdf.script.cjkFullWidthVsHalfWidth","pdf.script.trueTypeAndCffSubsetQuirks","pdf.script.toUnicodeSurrogatePairs","pdf.script.bfrangeLastByteCarryRule","pdf.script.actualTextForIndicReordering","pdf.script.variableAndMultipleMasterFonts","pdf.script.colorEmojiCompilation","pdf.script.cjkFallbackSelection"]
tests: ["corpus/pdf/d13-type3-encodings.pdf", "corpus/pdf/d19-typography-metrics.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF complex scripts, vertical CJK, combining marks, subset quirks, and color emoji

**What a viewer does with it:** render pre-shaped glyph IDs without double-shaping, shift vertical CJK (`WMode 1`) origins via `/DW2`/`/W2`, decode non-BMP UTF-16BE surrogate pairs in `/ToUnicode`, synthesize browser `cmap` tables for cmap-less TrueType subsets, and preserve logical Unicode via `/ActualText` for Indic scripts and Type 3 color emoji.

## Pre-shaped scripts, diacritics, and Arabic/Indic text

- **No runtime GSUB/GPOS**: producers shape complex scripts beforehand and emit final GIDs; combining marks use `w0 = 0` or negative `TJ` back-shifts.
- **Arabic & Indic extraction**: Arabic presentation forms (`U+FB50..U+FEFF`) and Kashida (`U+0640`) are normalized for search; Indic reordered vowel signs rely on `/ActualText` for exact logical copy/paste.

## Vertical CJK (`WMode 1`), subsets, and `/ToUnicode` rules

- **Vertical metrics**: `WMode 1` shifts glyph origin by `(w0/2, vy)` (default `/DW2 [880 -1000]`) and advances vertically; `/DW` defaults to `1000` for full-width ideographs; tate-chu-yoko mixes horizontal runs inside vertical columns.
- **Subset & `/ToUnicode` edge cases**: subsetted TrueType fonts may omit `cmap` (relying on `/CIDToGIDMap`); non-BMP characters use 8-hex-digit UTF-16BE surrogate pairs; `beginbfrange` increments only the final byte/code-unit without carrying across `0xFF`.
- **Variable fonts, color emoji & CJK fallback**: OpenType variable fonts are instantiated as static subsets; color emoji compile to `/Type3` `d0` CharProcs or images + `/ActualText`; missing CJK fonts fall back via `/CIDSystemInfo /Ordering` (`GB1`, `CNS1`, `Japan1`, `Korea1`) + `/Flags` (`Serif`).

## Viewer checklist

- Never run runtime OpenType shaping on PDF glyph streams.
- Apply `/DW2`/`/W2` origin shifts on `WMode 1` fonts and default omitted `/DW` to `1000`.
- Decode 4-byte UTF-16BE surrogate pairs in `/ToUnicode` and honor the `beginbfrange` no-carry rule.
- Prioritize `/ActualText` for Indic ligatures and Type 3 color emoji during copy/paste and search.
