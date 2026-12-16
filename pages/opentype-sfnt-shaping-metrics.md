---
id: "opentype/sfnt-shaping-metrics"
title: "OpenType sfnt packaging, metrics, GSUB/GPOS shaping, variable and color fonts"
format: "shared"
elements: ["sfntVersion","head","cmap","hhea","hmtx","vhea","vmtx","OS/2","GSUB","GPOS","GDEF","glyf","loca","CFF","CFF2","fvar","avar","gvar","HVAR","MVAR","STAT","COLR","CPAL","CBDT","CBLC","sbix","SVG ","ttcf"]
facts: ["opentype.sfnt.offsetTableAndDirectory","opentype.sfnt.headTable","opentype.sfnt.cmapSubtablePriority","opentype.sfnt.verticalMetricsDivergence","opentype.sfnt.hmtxHheaAdvances","opentype.sfnt.vheaVmtxCjk","opentype.sfnt.os2StyleWeightEmbedding","opentype.sfnt.gsubLookupsAndFeatures","opentype.sfnt.gposLookupsAndKernFallback","opentype.sfnt.gdefGlyphClasses","opentype.sfnt.glyfVsCffOutlines","opentype.sfnt.variableFonts","opentype.sfnt.colorFonts","opentype.sfnt.fontCollectionsTtc","opentype.sfnt.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenType sfnt packaging, metrics, GSUB/GPOS shaping, variable and color fonts

**What a viewer does with it:** parse a big-endian sfnt (or `ttcf` collection), pick a Unicode `cmap`, size lines from the correct OS/2 vs `hhea` metric set, run GSUB/GPOS with GDEF classes, and optionally apply variable-axis deltas and color-layer strikes.

## Offset Table, `head`, and `cmap`

Multi-byte fields are big-endian. `sfntVersion` `0x00010000` selects TrueType `glyf`/`loca`; tag `OTTO` selects CFF or CFF2. Directory checksums sum 4-byte-padded table payloads; `head.checksumAdjustment` is chosen so the whole-file uint32 sum equals `0xB1B0AFBA`.

`head.unitsPerEm` is 16..16384. `indexToLocFormat` 0 is short `loca` (uint16×2) and 1 is long `loca` (uint32). `macStyle` bit 0 is Bold and bit 1 is Italic.

`cmap` subtables are chosen in this order: full Unicode `(3,10)` / `(0,4)` format 12/13, then BMP `(3,1)` / `(0,3)` format 4, then symbol `(3,0)`, then Mac Roman `(1,0)` format 0/6.

## Metrics, OS/2 classification, and outlines

When `OS/2.fsSelection` bit 7 (`USE_TYPO_METRICS`) is set, line size comes from `sTypoAscender`, `sTypoDescender`, and `sTypoLineGap`. When it is clear, Win32/Word historically use `usWinAscent`/`usWinDescent` while macOS uses `hhea` `ascender`/`descender`/`lineGap`.

`hmtx` stores `advanceWidth` plus `lsb` for the first `hhea.numberOfHMetrics` glyphs; later glyphs reuse that last advance and store only `lsb`. `vhea`/`vmtx` do the same for CJK vertical `advanceHeight` and `topSideBearing`.

`OS/2.usWeightClass` is 100..900 and `usWidthClass` is 1..9. Embedding bits live in `fsType` (1, 2, 3, 8, 9). Style bits in `fsSelection` are 0 (italic), 5 (bold), 6 (regular), 7 (use typo metrics), 8 (WWS), and 9 (oblique). TrueType outlines are quadratic B-splines in `glyf`; CFF/CFF2 outlines are cubic Béziers.

## Shaping, variation, color, and collections

GSUB lookup types 1–8 cover single, multiple, alternate, ligature, contextual, chaining contextual, extension, and reverse-chaining substitutions. Common features include `liga`, `clig`, `rlig`, `calt`, `smcp`, and figure sets `lnum`/`onum`/`tnum`/`pnum`. GPOS lookup types 1–9 cover single adjustment, pair kerning, cursive, mark-to-base, mark-to-ligature, mark-to-mark, contextual, chaining, and extension; a legacy `kern` table is the fallback when GPOS is missing. GDEF classes are 1 Base, 2 Ligature, 3 Mark, 4 Component, plus optional mark-attachment classes.

Variable faces declare `fvar` axes `wght`/`wdth`/`ital`/`slnt`/`opsz`, optional `avar` segment maps, and deltas in `gvar`/`HVAR`/`MVAR` with `STAT` names. Color faces use `COLR` v0/v1 plus `CPAL`, Google PNG `CBDT`/`CBLC`, Apple `sbix`, or the `SVG ` table. Font collections start with `ttcf` and share table blobs across faces.

## Viewer checklist

- Parse the Offset Table as big-endian; treat `0x00010000` as `glyf`/`loca` and `OTTO` as CFF/CFF2; verify padded checksums and `head.checksumAdjustment`.
- Select `cmap` subtables in Unicode-full, BMP, symbol, then Mac Roman order, and honor `unitsPerEm` plus `loca` short/long format.
- When `fsSelection` bit 7 is set, size lines from `sTypo*` metrics; otherwise expect Win32 `usWin*` vs macOS `hhea` divergence.
- Repeat the last `hmtx`/`vmtx` advance beyond `numberOfHMetrics`/`numberOfVMetrics`, and classify GDEF Base/Ligature/Mark/Component before GSUB/GPOS.
- Prefer GPOS over legacy `kern`; apply `fvar`/`avar`/`gvar` (or `HVAR`/`MVAR`) and color tables when present; iterate every `ttcf` face.
