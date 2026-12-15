---
id: "pdf/producer-formatting-quirks"
title: "Real-world PDF producer formatting idioms (Chrome/Skia, Word, LibreOffice, LaTeX, InDesign)"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Tf","Tm","TJ","Tz","Tr","re","Border","CropBox","Do","BaseFont","ActualText"]
facts: ["pdf.producer.chromeSkiaPatterns","pdf.producer.wordExportIdioms","pdf.producer.libreOfficeExportIdioms","pdf.producer.latexTeXIdioms","pdf.producer.inDesignIllustratorIdioms","pdf.producer.scannedOcrLayerIdioms","pdf.producer.outlinedVectorText","pdf.producer.doubleStrikeFakeBold","pdf.producer.landscapeViaRotateVsCtm","pdf.producer.contentOutsideCropBox","pdf.producer.sharedHeaderFooterXObject","pdf.producer.cumulativeTdDrift","pdf.producer.subsetFontNameCollisions","pdf.producer.pdfTeXSymbolicFlagsOnly","pdf.producer.itaSuffixAndOmittedSerifFlag"]
tests: ["corpus/pdf/d19-typography-metrics.pdf", "corpus/pdf/d20-page-geometry-viewport.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# Real-world PDF producer formatting idioms (Chrome/Skia, Word, LibreOffice, LaTeX, InDesign)

**What a viewer does with it:** handle the concrete PDF output idioms emitted by major document producers — from Chrome/Skia `1 Tf` + scaled `Tm` and polygon borders to Word thin-rect underlines, LaTeX `TJ` micro-kerning, OCR `3 Tr` layers, double-strike fake bold, and merged-PDF subset font collisions.

## Producer-specific formatting patterns

- **Chrome / Skia**: `1 Tf` with size in `Tm`, Identity-H TrueType subsets, filled trapezoid polygons for CSS borders, soft-masked raster images for `box-shadow`.
- **Microsoft Word**: Tagged `/StructTreeRoot` + `/Artifact /Pagination`, thin filled `re f` rectangles for underlines and table rules, overlaid `/Link` annotations.
- **LibreOffice Writer**: PDF/A and PDF/UA tagging, optional Hybrid PDF embedding `.odt` in `/EmbeddedFiles`, `/ActualText` around soft hyphens and bullets.
- **LaTeX / TeX**: per-pair `TJ` kerning, microtype `Tz` (±2%), visible `/Link /Border` frames, custom math symbol encodings, and `pdfTeX` emitting `/Flags 4` (Symbolic-only) on every subsetted Type 1 font (omitting `FixedPitch`, `Serif`, `Italic`, and `ForceBold`), requiring `/Widths` uniformity checks plus `/ItalicAngle`, `/FontWeight`, and `/StemV` to recover monospace and style metadata.
- **InDesign / Illustrator**: `/TrimBox`/`/BleedBox`, `/OutputIntents`, `/OCProperties` layers, knockout groups, `/SMask /Luminosity` drop shadows, Pantone `/Separation` spot inks, and abbreviated `Ita` italic suffixes on commercial OpenType/CFF fonts (`MiloSerifOT-TextIta`, `MiloSerifOT-BoldIta`), while Word 365 and `dvipsk` may omit `/Flags` bit 2 (`Serif`) on serif families (`BookAntiqua`, `LucidaBright`).

## Cross-producer rendering and extraction pitfalls

- **OCR & outlined text**: OCR overlays invisible `3 Tr` text with `Tz` scaling over scanned images; outlined vector text uses `m`/`l`/`c`/`f` paths with no `BT..ET`.
- **Fake bold & precision**: deduplicate double-struck offset glyphs (~0.2–0.5 pt) during text extraction; track `T_m` and CTM in float64 to avoid cumulative `Td` drift.
- **Geometry & caching**: support landscape via wide `/MediaBox`, `/Rotate 90`, or `cm` rotation; clip rendering and text extraction to `/CropBox`; cache shared header/footer Form XObjects; key font caches by `(objNum, genNum)` rather than `/BaseFont` to survive merged-PDF subset collisions.

## Viewer checklist

- Key font caches by indirect object `(objNum, genNum)`, never by `/BaseFont` string alone.
- Clip both visual rendering and text extraction to `/CropBox`.
- Deduplicate overlapping identical glyphs from double-strike fake bold during copy/paste.
- Recognize thin filled `re f` rectangles as underlines/table rules when analyzing document layout.
