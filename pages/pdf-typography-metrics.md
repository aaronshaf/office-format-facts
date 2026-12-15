---
id: "pdf/typography-metrics"
title: "PDF font metrics, FontDescriptor styling, spacing operators, and T_rm composition"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["FontDescriptor","Ascent","Descent","CapHeight","XHeight","Widths","MissingWidth","ItalicAngle","StemV","FontWeight","FontStretch","Flags","Tf","Tz","Tw","Tc","Ts","Tr","Tm"]
facts: ["pdf.typo.descriptorVerticalMetrics","pdf.typo.widthsAndMissingWidthPrecedence","pdf.typo.stemItalicAndFallbackMetrics","pdf.typo.weightStretchFamily","pdf.typo.fontDescriptorFlagsBits","pdf.typo.syntheticBoldAndOblique","pdf.typo.charSetAndCidSetPdf20","pdf.typo.negativeFontSize","pdf.typo.horizontalScalingTz","pdf.typo.wordSpacingSingleByte0x20Only","pdf.typo.charSpacingTc","pdf.typo.textRiseTs","pdf.typo.textRenderingMatrixComposition","pdf.typo.abbreviatedBaseFontSuffixes"]
tests: ["corpus/pdf/d19-typography-metrics.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF font metrics, FontDescriptor styling, spacing operators, and `T_rm` composition

**What a viewer does with it:** size glyphs and text-selection boxes from `/Ascent`, `/Descent`, `/FontBBox`, and `/Widths` (never embedded `hmtx` alone), compute effective font size from `T_rm = T_state × T_m × CTM`, honor single-byte `0x20`-only `Tw`, and handle synthetic bold/oblique and negative `Tf` sizes cleanly.

## FontDescriptor metrics and substitution cues

- **Vertical metrics (1000-unit glyph space)**: `/Ascent` (positive), `/Descent` (negative), `/CapHeight`, `/XHeight`, `/Leading`, with fallback to `/FontBBox` (`ury`/`lly`) or embedded `OS/2`/`hhea` tables when descriptors are missing or zero.
- **Advance widths**: PDF `/Widths[c - FirstChar]` (or CID `/W`/`/DW`) and `/MissingWidth` (default `0`) override embedded `hmtx` advance widths.
- **Substitution & styling**: `/ItalicAngle`, `/StemV`, `/StemH`, `/AvgWidth`, `/MaxWidth`, `/FontWeight` (100..900), `/FontStretch`, `/FontFamily`, and 1-indexed `/Flags` (`FixedPitch`, `Serif`, `Symbolic`, `Script`, `Nonsymbolic`, `Italic`, `AllCap`, `SmallCap`, `ForceBold`). When `/FontWeight` or `/FontStretch` is omitted, parse abbreviated PostScript `/BaseFont` suffixes (`-Dm`/`-SemiBd` → `600`, `-Bd`/`-BdIt` → `700`, `-Blk`/`-BlkCn` → `900` + `condensed`, `-It`/`-Obl` → italic). `/CharSet` and `/CIDSet` are deprecated in PDF 2.0.

## Spacing operators, synthetic styles, and `T_rm`

- **Exact `T_rm` composition**: `T_rm = [T_fs * (Tz/100), 0, 0; 0, T_fs, 0; 0, Ts, 1] × T_m × CTM`. Effective rendered size includes both `Tf` and `Tm` scaling (many producers emit `1 Tf` with `12 0 0 12 x y Tm`). Negative `Tf` flips glyph space vertically/horizontally.
- **Spacing semantics**: `Tc` applies to every glyph (single-byte or CID); `Tw` applies **only** to single-byte character code `0x20` (never multi-byte CID `0x0020` or `0xA0`); `Tz` (default `100%`) scales glyph width, `Tc`, `Tw`, and `TJ`; `Ts` shifts the painted baseline without altering `T_m`/`T_lm`.
- **Synthetic bold & oblique**: producers emit `2 Tr` (fill+stroke) or double-strike offsets for synthetic bold, and sheared `Tm` matrices for synthetic oblique.

## Viewer checklist

- Advance glyph positions using PDF `/Widths` / `/MissingWidth` rather than embedded font `hmtx`.
- Compute effective font size from the combined `T_rm` matrix, not `Tf` alone.
- Apply `Tw` strictly to single-byte `0x20` codes, never to CIDFont space codes.
- Deduplicate double-struck synthetic bold glyphs during text extraction.
