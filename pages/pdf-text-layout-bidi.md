---
id: "pdf/text-layout-bidi"
title: "PDF text layout, justification, TJ kerning, bidi order, and text-layer reconstruction"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["BT","ET","Td","TD","Tm","T*","Tj","TJ","Tr","ReversedChars","ToUnicode","Do"]
facts: ["pdf.layout.glyphAdvanceFormula","pdf.layout.tjAdjustmentSign","pdf.layout.lineAdvanceEquivalences","pdf.layout.btEtStatePersistence","pdf.layout.justificationEncoding","pdf.layout.bidiVisualVsLogicalOrder","pdf.layout.reversedCharsMarkedContent","pdf.layout.softHyphenReflow","pdf.layout.textClipAccumulation","pdf.layout.invisibleOcrTextMode3","pdf.layout.eolAndSpaceInference","pdf.layout.ligatureAndMultiCodepointUnicode","pdf.layout.formXObjectTextIsolation","pdf.layout.tjAdjustmentRegimes","pdf.layout.rtlExtractionPrecedenceAndMirroring","pdf.layout.trmAnisotropicHorizontalScale","pdf.layout.tjTrailingNumericAdjustment"]
tests: ["corpus/pdf/d19-typography-metrics.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF text layout, justification, `TJ` kerning, bidi order, and text-layer reconstruction

**What a viewer does with it:** compute exact horizontal and vertical glyph advances with inverted-sign `TJ` kerning, persist text state across `BT ... ET`, union `Tr 4..7` text clipping paths until `ET`, include invisible `Tr 3` OCR layers in search/selection, and recover logical word/line/bidi order for text layers and copy/paste.

## Glyph displacement, `TJ` sign, and `BT ... ET` rules

- **Displacement equations & anisotropic `T_rm` scale**: horizontal `tx = ((w0 - Tj/1000) * T_fs + Tc + Tw_if_0x20) * (Tz/100)`; vertical `ty = (w1 - Tj/1000) * T_fs + Tc + Tw_if_0x20`. From `T_rm = [T_fs * (T_h/100), 0, 0; 0, T_fs, 0; 0, T_rise, 1] × T_m × CTM`, vertical scale `sy = hypot(T_rm.c, T_rm.d)` sets rendered font size while `sx = hypot(T_rm.a, T_rm.b)` sets horizontal advance; whenever `|sx / sy - 1| > 0.005` (e.g. IRS Form W-9 `7.68 0 0 8 Tm` → `0.96`), glyphs must scale horizontally by `sx / sy` rather than relying on `Tz` alone.
- **`TJ` sign convention & trailing adjustments**: positive numbers move **backward/left** (tightening); negative numbers move **forward/right** (widening gaps). A trailing numeric displacement at the end of a `TJ` array advances `T_m` only and must not inflate the preceding text span's visual advance width.
- **Line operators & persistence**: `TD` sets `T_l = -ty`; `T*` equals `0 (-T_l) Td`; `'` equals `T* Tj`; `"` sets `Tw` and `Tc` then `'`. `BT` resets `T_m` and `T_lm` to identity, while `Tc`, `Tw`, `Tz`, `Tl`, `Tf`, `Tr`, and `Ts` persist across `BT ... ET` until changed or restored by `Q`.
- **Text clipping & OCR**: `Tr 4..7` union all glyph outlines inside one `BT ... ET` and intersect the clip only at `ET`. `Tr 3` advances without painting and is used for searchable OCR text layers. Form XObjects (`Do`) cannot appear inside `BT ... ET` and isolate state via implicit `q ... Q`.

## Justification, bidi, hyphenation, and ligatures

- **Justification & space inference**: PDF has no justify operator; producers emit `Tw`, negative `TJ` gaps, or `Td`/`Tm` jumps. Text layers infer spaces and `hasEOL` line breaks from geometric gaps, distinguishing four negative `TJ` regimes relative to the font's space width (`spaceW`): intra-word kerning (`-Tj < 100`), letter-spaced tracking (`100 <= -Tj < 0.5 * spaceW`, which must not inject spaces into tracked headings), true word spaces (`0.5 * spaceW <= -Tj < 1.5 * spaceW`), and large tabular/column jumps (`-Tj >= 1.5 * spaceW`, which split into a new positioned run).
- **Bidi, `/ActualText` & `/ReversedChars`**: streams often store RTL scripts in visual left-to-right order. Logical `/ActualText` overrides raw glyph extraction verbatim; otherwise viewers reverse `/ReversedChars` spans explicitly and reverse untagged visual-order Hebrew/Arabic runs to logical order while preserving embedded LTR numeric/Latin sub-runs and mirroring paired brackets (`()`, `[]`, `{}`).
- **Hyphens & ligatures**: trailing soft hyphens (`U+00AD`) are stripped on reflow/copy while hard hyphens (`U+002D`) remain; `/ToUnicode` and AGL underscore splitting expand single-glyph ligatures (`fi`, `ffi`) to multi-codepoint strings.

## Viewer checklist

- Subtract `TJ` numbers (in thousandths of an em) from glyph advances rather than adding them.
- Union `Tr 4..7` glyph outlines across the full `BT ... ET` block before intersecting the clip at `ET`.
- Keep `Tr 3` invisible text in the selectable/searchable text layer.
- Preserve `Tf`, `Tl`, `Tc`, `Tw`, `Tz`, `Tr`, and `Ts` across consecutive `BT ... ET` blocks.
