---
id: "pdf/embedded-font-programs"
title: "Embedded PDF font programs: Type 1, CFF, TrueType, OpenType, and cmap/GID mapping"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["FontFile","FontFile2","FontFile3","Length1","Length2","Length3","CIDToGIDMap","FontBBox","BaseFont","MissingWidth"]
facts: ["pdf.fontprog.type1LengthSegments","pdf.fontprog.type1EexecAndLenIV","pdf.fontprog.type1SeacComposites","pdf.fontprog.fontMatrixDefault","pdf.fontprog.fontFile3Subtypes","pdf.fontprog.trueTypeRequiredTables","pdf.fontprog.trueTypeCmapLookupOrder","pdf.fontprog.cffCharsetAndFdSelect","pdf.fontprog.subsetPrefixNormalization","pdf.fontprog.zeroFontBBoxFallback","pdf.fontprog.cidToGidMapIdentityVsStream","pdf.fontprog.notdefGlyphZeroRule","pdf.fontprog.symbolicTrueTypeEmptyToUnicode","pdf.fontprog.sfntStyleMetadataFallback","pdf.fontprog.type1LenIVThresholdAndFontMatrix","pdf.fontprog.viewerChecklist"]
tests: ["corpus/pdf/d04-fonts-encoding.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# Embedded PDF font programs: Type 1, CFF, TrueType, OpenType, and cmap/GID mapping

**What a viewer does with it:** decode embedded PostScript Type 1 (`/FontFile`), TrueType (`/FontFile2`), and CFF/OpenType (`/FontFile3`) programs, synthesize missing browser OTS tables, apply symbolic vs non-symbolic TrueType `cmap` lookup rules, and map CIDs to GIDs without metric or glyph corruption.

## PostScript Type 1 and CFF internals

- **Type 1 segments, `lenIV` & `FontMatrix`**: `/FontFile` strips PFB segment headers and records cleartext (`/Length1`), `eexec`-encrypted (`/Length2`), and fixed-trailer (`/Length3`) byte lengths. Decryption uses the 16-bit stream cipher (`R = 55665` for `eexec`, `R = 4330` with `/lenIV` default `4` for `CharStrings`: `lenIV == 0` is still encrypted with 0 prefix bytes, while `lenIV < 0` disables charstring encryption). Legacy `seac` accented composites must be expanded when transcoding to CFF/OpenType; pure-scale `FontMatrix` (e.g. `0.0005` = 2000 upm) preserves directly as CFF `FontMatrix`, whereas sheared/slanted matrices bake the shear into 1000-upm outlines.
- **CFF & `FontMatrix`**: `/FontFile3` carries `/Subtype` `/Type1C`, `/CIDFontType0C`, or `/OpenType`. Type 1/CFF default to `FontMatrix [0.001 0 0 0.001 0 0]` (1000 units/em), while CID-keyed CFF uses its `Charset` table for CID-to-GID mapping and `FDSelect` to choose each glyph's `Private` dictionary and local `Subrs`.

## TrueType, OpenType, CIDToGIDMap, and fallback rules

- **Subsetted TrueType, SFNT style fallback & browser OTS**: `/FontFile2` subsets frequently omit `cmap`, `OS/2`, `post`, and `name`; browser viewers must synthesize them for OpenType Sanitizer (`@font-face`) acceptance. When `/BaseFont` omits style suffixes and `/FontDescriptor` omits `ForceBold`/`ItalicAngle`/`FontWeight`, viewers should inspect embedded SFNT `head.macStyle` (bit 0 = bold, bit 1 = italic) and `OS/2` (`usWeightClass >= 600`, `fsSelection` bit 0 = italic, bit 5 = bold) to recover bold/italic styling.
- **TrueType `cmap` lookup & symbolic Quartz/Excel subsets**: non-symbolic simple fonts map via `/Encoding` → Adobe Glyph List → `(3,1)` Microsoft Unicode `cmap` (falling back to `(1,0)`), whereas symbolic fonts ignore `/Encoding` and query `(1,0)` or `(3,0)` Microsoft Symbol `cmap` (with `0xF000` high-byte offset). macOS Quartz/Excel subsets often emit `/Flags 4` (Symbolic), no `/Encoding`, an empty `/ToUnicode` CMap, and a minimal 11-table `/FontFile2` (omitting `OS/2`, `post`, and `(3,1)` `cmap`), so web viewers must load `/FontFile2` via `(1,0)`/`(3,0)` and synthesize OTS-compliant `(3,1)` `cmap`, `OS/2`, and `post` tables rather than rendering raw ASCII bytes.
- **CID mapping, prefixes, and `.notdef`**: `/CIDToGIDMap` streams on `/CIDFontType2` store big-endian `uint16` GIDs (`2 * CID`); subset prefixes are strictly 6 uppercase ASCII letters plus `+`; `[0 0 0 0]` `/FontBBox` means unbounded (do not clip); unmapped codes fall back to GID 0 (`.notdef`) advancing by `/MissingWidth` (or `/DW`).

## Viewer checklist

- Split Type 1 `/FontFile` streams via `/Length1`/`/Length2`/`/Length3` and decrypt `eexec` (`55665`) + `CharStrings` (`4330`, `lenIV`).
- Synthesize missing OTS tables (`name`, `OS/2`, `post`, `cmap`) for subsetted `/FontFile2` TrueType programs.
- Dispatch symbolic TrueType fonts to `(1,0)`/`(3,0)` (`+0xF000`) cmaps and non-symbolic fonts to `(3,1)` via AGL.
- Read binary `/CIDToGIDMap` streams as big-endian `uint16` and never clip to a `[0 0 0 0]` `/FontBBox`.
