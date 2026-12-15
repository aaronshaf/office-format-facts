---
id: "pdf/type3-encodings-cmaps"
title: "PDF Type 3 fonts, predefined encodings, CMap tables, and embedded font streams"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Type3","CharProcs","FontMatrix","FontBBox","d0","d1","WinAnsiEncoding","MacRomanEncoding","CIDSystemInfo","CIDToGIDMap","DW2","W2","FontFile","FontFile2","FontFile3"]
facts: ["pdf.type3.dictKeys","pdf.type3.d0AndD1Operators","pdf.encoding.predefinedNames","pdf.encoding.winAnsiVsLatin1","pdf.encoding.trueTypeNonSymbolicVsSymbolic","pdf.cmap.predefinedCollections","pdf.cmap.cidSystemInfo","pdf.cmap.streamDirectives","pdf.cid.verticalMetrics","pdf.cid.cidToGidMap","pdf.font.embeddedStreamSubtypes","pdf.font.subsetPrefix","pdf.font.aglAndActualText","pdf.font.aglSuffixFallbackOnUfffd","pdf.encoding.implicitBuiltInAndFirstCodeWidth"]
tests: ["corpus/pdf/d13-type3-encodings.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF Type 3 fonts, predefined encodings, CMap tables, and embedded font streams

**What a viewer does with it:** execute Type 3 `/CharProcs` glyph streams using `d0`/`d1`, map single-byte and TrueType codes via Annex D encodings, tokenize Type 0 composite strings through CMap codespace ranges and `/CIDToGIDMap`, and extract Unicode text in spec precedence order.

## Type 3 fonts (`d0` and `d1`)

A `/Type3` font defines each glyph as a PDF content stream in `/CharProcs` transformed from glyph space to text space by `/FontMatrix` (commonly `[0.001 0 0 0.001 0 0]`) and bounded by `/FontBBox`. Every CharProc must begin with `d0` (coloured glyph, not monochrome-cacheable) or `d1` (monochrome shape glyph with bounding box; colour operators inside are ignored).

## Predefined encodings and TrueType cmap selection

- **Named & built-in encodings**: font `/Encoding` uses `WinAnsiEncoding` (Windows-1252, not raw ISO-8859-1 in `0x80..0x9F`), `MacRomanEncoding`, or `MacExpertEncoding`, while simple fonts omitting `/Encoding` use their built-in encoding (`StandardEncoding` for non-symbolic Type 1 or embedded program encoding), and `PDFDocEncoding` applies to PDF text strings. When multiple single-byte codes map to the same glyph name, the first code's `/Widths` entry wins.
- **TrueType cmap rules**: non-symbolic TrueType fonts map `/Encoding` + `/Differences` via the Adobe Glyph List into the Windows Unicode `(3,1)` cmap (falling back to Mac Roman `(1,0)`). Symbolic TrueType fonts ignore `/Encoding` and index `(3,0)` (with `0xF000` offset) or `(1,0)` directly.

## CMaps, CIDSystemInfo, and vertical metrics

- **Predefined CMaps**: `Identity-H`/`Identity-V` and CJK collections (`Adobe-GB1`, `Adobe-CNS1`, `Adobe-Japan1`, `Adobe-Korea1`) matched by `/CIDSystemInfo` (`/Registry`, `/Ordering`, `/Supplement`).
- **Embedded CMap streams**: `begincodespacerange` controls 1–4 byte tokenization, `begincidchar`/`begincidrange` map codes to CIDs, `beginbfchar`/`beginbfrange` map to UTF-16BE in `ToUnicode` CMaps, and `usecmap` inherits from a base CMap.
- **CIDFont metrics & GIDs**: vertical `/WMode 1` uses `/DW2` (default `[880, -1000]`) and `/W2`; `CIDFontType2` maps CIDs to TrueType GIDs via `/CIDToGIDMap` (`/Identity` or a big-endian 16-bit stream).

## Embedded font programs, subsets, and Unicode extraction

- **Font streams**: `/FontFile` (Type 1 with `/Length1`–`/Length3`), `/FontFile2` (TrueType), and `/FontFile3` (`/Type1C`, `/CIDFontType0C`, or `/OpenType`).
- **Subset tags**: 6 uppercase ASCII letters plus `+` (e.g., `/ABCDEF+Helvetica`).
- **Unicode fallback order**: `/ActualText` → `/ToUnicode` CMap → `/Encoding` + `/Differences` via Adobe Glyph List → predefined CJK UCS2 CMap. When `/ToUnicode` is absent or yields `U+FFFD` (such as InDesign stylistic alternates `/t_h.1`, `/i.noconnect`, `/t.up`, `/s.alt`, `/n.up`), fall back to the `/Differences` glyph name: strip from the first `.` onward, split ligatures on `_`, and map each component via the Adobe Glyph List.

## Viewer checklist

- Start every Type 3 CharProc execution by inspecting `d0` vs `d1` to decide whether colour operators apply.
- Decode `WinAnsiEncoding` using Windows-1252 (`0x80` Euro, `0x91..0x97` quotes/dashes), not raw ISO-8859-1.
- Respect CMap `begincodespacerange` byte lengths and `/CIDToGIDMap` streams for subsetted TrueType CIDFonts.
- Strip `XXXXXX+` subset prefixes when matching font families, and follow `/ActualText` → `/ToUnicode` → AGL → CJK UCS2 for text extraction.
