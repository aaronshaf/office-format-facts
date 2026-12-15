---
id: "pdf/viewer-rendering-edge-cases"
title: "Real-world PDF viewer edge cases: tricky fonts, SASLprep, predictors, hairlines, and text layers"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Predictor","SMask","Luminosity","BC","w","DA","Encrypt","Name","#XX"]
facts: ["pdf.edge.trickyCjkTrueTypeHints","pdf.edge.spacingAccentsRecombination","pdf.edge.standard14MetricSubstitutions","pdf.edge.saslPrepUnicodePasswords","pdf.edge.predictorByteFormula","pdf.edge.daSavedStateScopeIgnore","pdf.edge.hairlineZeroLineWidth","pdf.edge.smaskBackdropAndLuminosity","pdf.edge.nameEscapeHashHex","pdf.edge.arabicPresentationFormJoining","pdf.edge.incrementalWriteEncryptExempt","pdf.edge.textLayerZeroWidthMarks","pdf.edge.urwAndComputerModernBaseFonts","pdf.edge.viewerChecklist"]
tests: ["corpus/pdf/d04-fonts-encoding.pdf","corpus/pdf/d06-colors-transparency.pdf","corpus/pdf/d07-streams-filters-images.pdf","corpus/pdf/d12-paths-extgstate.pdf","corpus/pdf/d19-typography-metrics.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# Real-world PDF viewer edge cases: tricky fonts, SASLprep, predictors, hairlines, and text layers

**What a viewer does with it:** handle battle-tested edge cases surfaced across production PDF viewers — tricky CJK TrueType hint tables, spacing-accent recombination, RFC 4013 SASLprep password normalization, TIFF/PNG predictor byte widths, `0 w` device hairlines, `/SMask /Luminosity` luma weights, and `#XX` name escapes.

## Fonts, text layers, and passwords

- **Tricky CJK TrueType, Standard 14 & URW/TeX fallbacks**: legacy CJK fonts (`MingLiU`, `PMingLiU`, `DFKai-SB`, `DFGothic-EB`, `DFMing`) position composite components via `cvt`/`fpgm`/`prep` hints and must be identified (by family name or table checksums) before browser OTS sanitization rewrites bounding boxes. Non-embedded Standard 14 fonts map to metrically compatible families (`Liberation`, `Nimbus`, `Tinos`/`Arimo`/`Cousine`) locked to `/Widths`, and URW (`NimbusRomNo9L-*` → serif, `NimbusSanL-*` → sans, `NimbusMonL-*` → monospace) plus TeX Computer Modern (`CMR*`/`CMMI*`/`CMSY*` → serif, `CMTT*`/`SFTT*` → monospace) prefixes recover family/weight/slant cleanly when Type 1 PFBs are substituted.
- **Accents, Arabic & zero-width marks**: recombine standalone Type 1/TeX spacing accents into Unicode combining marks (NFC), keep `\p{Mn}` zero-width marks attached to their preceding base glyph span in DOM text layers, and normalize Arabic Presentation Forms via NFKC for search.
- **SASLprep & encryption exemptions**: R=5/6 (AES-256) passwords apply RFC 4013 SASLprep (non-ASCII spaces → `0x20`, strip format controls, NFKC, 127-byte UTF-8 truncation). When serializing encrypted PDFs, never encrypt `/Encrypt`, `/XRef`, or `/Metadata` when `/EncryptMetadata false`.

## Streams, graphics, names, and `/DA`

- **Predictors (`1`, `2`, `10..15`)**: `pixBytes = ceil(Colors * BPC / 8)` and `rowBytes = ceil(Columns * Colors * BPC / 8)`; all PNG predictor values `10..15` read the per-row 1-byte filter tag (`0..4`).
- **Hairlines, soft masks, names & `/DA`**: clamp `0 w` to 1 device pixel (`1 / scale` user unit); evaluate `/SMask /Luminosity` over `/BC` (default black) with `Y = 0.30 R + 0.59 G + 0.11 B`; decode `#XX` hex escapes in `/Name` tokens (forbidding `#00`); ignore operators inside `q ... Q` when parsing `/DA`.

## Viewer checklist

- Detect tricky CJK TrueType subsets (`MingLiU`, `DFKai-SB`, etc.) before OTS sanitization so composite glyphs stay aligned.
- Apply RFC 4013 SASLprep + 127-byte UTF-8 truncation for R=5/6 passwords and decode `#XX` escapes in `/Name` tokens.
- Clamp `0 w` strokes to 1 device pixel and compute `/SMask /Luminosity` over `/BC` with `0.30`/`0.59`/`0.11` weights.
- Compute Flate/LZW predictor `rowBytes` as `ceil(Columns * Colors * BPC / 8)` and read per-row PNG filter tags for `Predictor 10..15`.
