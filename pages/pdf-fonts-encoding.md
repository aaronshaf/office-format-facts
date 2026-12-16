---
id: "pdf/fonts-encoding"
title: "PDF simple and composite fonts, encodings, and font programs"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Font","Subtype","BaseFont","FirstChar","LastChar","Widths","MissingWidth","FontDescriptor","Flags","Encoding","BaseEncoding","Differences","FontFile","FontFile2","FontFile3","Type0","CIDFontType0","CIDFontType2","DescendantFonts","CIDToGIDMap","DW","W","ToUnicode","Tf"]
facts: ["pdf.fonts.simpleDictKeys","pdf.fonts.base14","pdf.fonts.widthsRequired","pdf.fonts.differences","pdf.fonts.fontDescriptorFlags","pdf.fonts.fontFileKeys","pdf.fonts.symbolicCmap","pdf.fonts.type0Identity","pdf.fonts.cidWidths","pdf.fonts.cmapCodespace","pdf.fonts.toUnicode","pdf.fonts.missingFontFallback","pdf.fonts.danglingResourceName","pdf.fonts.delta20Model"]
tests: ["corpus/pdf/d04-fonts-encoding.pdf", "corpus/pdf/alloy-pdf-dangling-resource.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF simple and composite fonts, encodings, and font programs

**What a viewer does with it:** resolve a `Tf` resource into either a simple font (one byte per code, with an encoding) or a composite font (a CMap decides code length, then a CIDFont supplies glyphs and widths), load the embedded program or a substitute, and keep the producer's widths for layout.

## Simple font dictionaries

A simple font has `/Type /Font`, a `/Subtype` of `Type1`, `MMType1`, `TrueType`, or `Type3`, and a `BaseFont`. Non-base-14 fonts also need `FirstChar`, `LastChar`, `Widths`, and a `FontDescriptor`. `Type3` fonts describe glyphs as content streams and are handled separately.

## Base-14 names

Times, Helvetica, Courier, Symbol, and ZapfDingbats, with their bold and italic variants, may be named without embedding. The viewer supplies glyphs and metrics, so the substituted face differs between viewers and line breaks can drift.

## Widths

`Widths[i]` is the advance for code `FirstChar + i` in glyph space. Codes outside the range take the descriptor's `MissingWidth`, which defaults to 0. Widths drive layout even when the glyph shape is substituted.

## Encodings and Differences

An `Encoding` dictionary can name a `BaseEncoding` (`StandardEncoding`, `WinAnsiEncoding`, `MacRomanEncoding`, or `MacExpertEncoding`) and a `Differences` array. In `Differences`, an integer code is followed by glyph names; each name binds to the current code and the code then increments. `Differences` overrides the base for the codes it lists. For a symbolic non-base-14 font with no `Encoding`, the font program's built-in encoding is used.

## Descriptor flags

`Flags` bits include FixedPitch (1), Serif (2), Symbolic (4), Script (8), Nonsymbolic (32), Italic (64), AllCap (65536), SmallCap (131072), and ForceBold (262144). `Symbolic` together with `Nonsymbolic` decides whether the viewer trusts the built-in encoding or applies `Encoding`.

## Embedded programs

`FontFile` holds a Type 1 program, `FontFile2` a TrueType program, and `FontFile3` a CFF or OpenType program with a `/Subtype` naming the variant. The key tells the viewer which parser to run first.

For symbolic TrueType fonts without an `Encoding`, a common approach is to look up the `(3,0)` symbol cmap using the raw code and then the code offset into the `0xF000` private-use range. The order differs across implementations and needs measurement.

## Composite fonts

A `Type0` font uses an `Encoding` that is a predefined CMap name or an embedded CMap stream. `Identity-H` gives two-byte codes that are CIDs. `DescendantFonts` holds one CIDFont, whose `CIDToGIDMap` defaults to Identity for `CIDFontType2`. Widths come from `DW` (default 1000) and the `W` array, which takes forms `c [w1 w2 ...]` or `cfirst clast w`.

## CMaps and codespace

The `begincodespacerange` entries in a CMap set how many bytes each code occupies. Readers test the ranges in order and take the first match, so mixed one- and two-byte codespaces need ordered testing.

## ToUnicode

`ToUnicode` maps codes to UTF-16BE strings through `bfchar` pairs and `bfrange` entries. Search and copy use it, so a wrong or missing map gives correct glyphs with unusable text.

## Missing resources and missing programs

When a non-base-14 font has no embedded program, the viewer substitutes a face and keeps the producer's `Widths` so line breaks stay put; Poppler 24.02 `pdftotext -bbox` advanced an unembedded Type1 face using its `Widths` (1000 units = 1 em) and wrapped at the page edge. A `Tf` that names a font absent from `Resources` is an error in the content; Poppler 24.02 skips the showing operator without substituting a default face and continues the stream. Acrobat and pdf.js fallbacks still need recording.

## Version note

PDF 2.0 keeps the simple and composite font model and the descriptor keys. The deltas to check are the deprecated font types and encoding entries in the 2.0 deprecation clauses, which must be pulled and marked before any 2.0 rule is written.

## Viewer checklist

- Choose simple or composite handling from `Subtype`, and read codes using the CMap codespace for composite fonts.
- Apply `Differences` over `BaseEncoding`, and fall back to the built-in encoding for symbolic fonts.
- Keep `Widths` or `W`/`DW` for advances even when substituting glyphs.
- Use `ToUnicode` for text extraction and the descriptor program key to pick the parser.
- Skip a dangling `Tf` font rather than stopping the content stream.
