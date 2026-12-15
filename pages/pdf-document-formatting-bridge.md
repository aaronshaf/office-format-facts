---
id: "pdf/document-formatting-bridge"
title: "PDF document formatting mechanics: paragraphs, lists, tables, decorations, and reflow"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["P","L","LI","Lbl","LBody","Table","TR","TH","TD","Artifact","Note","FENote","Link","W","ArtBox","Widths"]
facts: ["pdf.docfmt.paragraphSpacingBaked","pdf.docfmt.listsAndHangingIndents","pdf.docfmt.tablesPathsPlusText","pdf.docfmt.underlinesAndStrikethrough","pdf.docfmt.textHighlightAndShading","pdf.docfmt.headersFootersArtifacts","pdf.docfmt.footnotesAndEndnotes","pdf.docfmt.multiColumnReadingOrder","pdf.docfmt.hyperlinksDecoupledFromText","pdf.docfmt.framesBordersTextBoxes","pdf.docfmt.tabsAndLeadersBaked","pdf.docfmt.marginsAndPageBoxes","pdf.docfmt.fontSubstitutionMetricDrift","pdf.docfmt.trackedTjLetterSpacingVsScaleX"]
tests: ["corpus/pdf/d19-typography-metrics.pdf", "corpus/pdf/d20-page-geometry-viewport.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF document formatting mechanics: paragraphs, lists, tables, decorations, and reflow

**What a viewer does with it:** understand how high-level document formatting (paragraphs, lists, tables, underlines, highlights, headers/footers, footnotes, columns, links, tabs, and margins) compiles into low-level PDF paths, text matrices, annotations, and Tagged PDF structure so rendering, text selection, and reflow stay faithful.

## Flow constructs compiled into absolute geometry

- **Paragraphs, tabs & margins**: no native margin-collapse or tab-stop operators exist; producers bake spacing and tabs into explicit `Td`/`Tm` jumps and dot-leader glyphs/dashes, while `/MediaBox`/`/CropBox` hold physical sheet bounds (margins baked into coordinates).
- **Lists & footnotes**: bullets/numbers are ordinary glyphs plus a `Td` jump (logical structure via `/L`/`/LI`/`/Lbl`/`/LBody`); footnotes use separator rules + superscript `Ts` + Tagged `/Note` (or PDF 2.0 `/FENote`).
- **Multi-column reading order**: content streams may paint out of reading order; viewers prioritize `/StructTreeRoot`, then `/Threads`, then geometric column segmentation.

## Tables, decorations, shading, headers/footers, and links

- **Tables & frames**: tables are decoupled stroked rules (`m`/`l`/`re S`), filled cell backgrounds (`re f`), and positioned text runs (logical grid only via `/Table`/`/TR`/`/TH`/`/TD`); text boxes use `W n` or Form `/BBox` clipping.
- **Underlines, strikethrough & highlights**: underlines and strikethrough are independent stroked paths or thin filled rects (logical `/TextDecorationType` in Tagged PDF); inline shading paints **before** text, while `/Highlight` annotations paint **after** text with `/BM /Multiply`.
- **Headers/footers & links**: running pagination is wrapped in `/Artifact << /Type /Pagination /Subtype /Header|/Footer|/Watermark >>`; hyperlinks are decoupled `/Link` annotations overlaid on visual text.
- **Font substitution & tracked `TJ`**: when substituting non-embedded fonts — or embedded PostScript Type 1 (`/FontFile` PFB) and Type 3 (`/CharProcs`) fonts that browser CSS `@font-face` cannot load natively — lock glyph placement or run advances (`scaleX`) to PDF `/Widths` to prevent column collisions and line overflow. For uniformly letter-spaced `TJ` runs (e.g. `[(O)-200(R)-200(I)-200(G)]`), use CSS `letter-spacing` or per-glyph offsets rather than horizontal `scaleX` so glyph strokes are not distorted.

## Viewer checklist

- Composite `/Highlight` annotations with `/BM /Multiply` (or translucent `/CA`) so text remains legible.
- Skip `/Artifact /Pagination` runs during accessible reading and reflow.
- Always render an interactive `/Link` annotation overlay — visual blue/underlined text alone is not clickable.
- Lock substituted font advances to PDF `/Widths` rather than local font native advances.
