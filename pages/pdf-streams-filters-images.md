---
id: "pdf/streams-filters-images"
title: "PDF stream objects, compression filters, PNG/TIFF predictors, and image XObjects"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["stream","/Length","/Filter","/DecodeParms","/FlateDecode","/Predictor","/Subtype /Image","/SMask","BI/ID/EI","/Subtype /Form"]
facts: ["pdf.stream.syntaxAndLength","pdf.stream.filterPipeline","pdf.stream.asciiAndRunLength","pdf.stream.flateAndLzw","pdf.stream.predictors","pdf.stream.bilevelFilters","pdf.stream.dctAndJpxFilters","pdf.stream.imageXObjectDict","pdf.stream.imageDecodeArray","pdf.stream.imageMasking","pdf.stream.inlineImagesAndPdf20","pdf.stream.formXObjects","pdf.stream.viewer"]
tests: ["corpus/pdf/d07-streams-filters-images.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF streams, filters, predictors, and image XObjects

**What a viewer does with it:** slice exact `/Length` raw bytes after `stream` + `LF` or `CR+LF`, evaluate `/Filter` chains left-to-right with `/DecodeParms` and decompression caps, reconstruct TIFF/PNG predictor scanlines, and composite `/Subtype /Image` and `/Subtype /Form` XObjects onto user space.

## Stream framing and filter pipelines

PDF streams are always indirect objects whose `stream` keyword must be followed by `LF` (`0x0A`) or `CR+LF` (`0x0D 0x0A`)—never a bare `CR`—followed by `/Length` raw encoded bytes before `endstream`. PDF 2.0 adds an optional non-binding `/DL` decoded-size hint; external stream file specs (`/F`, `/FFilter`, `/FDecodeParms`) must remain blocked from arbitrary filesystem or network fetches by default.

When `/Filter` is a name or array `[f0 ... fn-1]`, decoding applies `f0` first and pairs each stage with the corresponding dictionary or `null` in `/DecodeParms`. Ten standard filters exist:

- **ASCII and RLE:** `/ASCIIHexDecode` skips whitespace until `>` (padding an odd final nibble with `0`), `/ASCII85Decode` maps 5 characters in `!`..`u` (or `z` for four zero bytes) to 4 bytes until `~>`, and `/RunLengthDecode` copies `b + 1` literals for `0..127`, repeats `257 - b` times for `129..255`, and stops at `128`.
- **Deflate and LZW:** `/FlateDecode` wraps RFC 1951 DEFLATE inside RFC 1950 zlib + Adler-32 (`corpus/pdf/d07-streams-filters-images.pdf` uses `/FlateDecode` on page contents), while `/LZWDecode` reads 9..12-bit MSB-first codes (clear `256`, EOD `257`, `/EarlyChange` default `1`). Both enforce memory and ratio bounds against decompression bombs.

## TIFF and PNG predictors

Shared `/FlateDecode`/`/LZWDecode` `/DecodeParms` defaults are `/Predictor 1`, `/Colors 1`, `/BitsPerComponent 8`, and `/Columns 1`:

- `/Predictor 1`: identity passthrough.
- `/Predictor 2`: TIFF Predictor 2 performs component-wise horizontal modulo addition per scanline with no extra row prefix byte.
- `/Predictor 10..15`: values `10` (None), `11` (Sub), `12` (Up), `13` (Average), `14` (Paeth), and `15` (Optimum) all engage the same row-tagged decoder—every scanline starts with a 1-byte filter tag (`0` None, `1` Sub, `2` Up, `3` Average `floor((left + up) / 2)`, `4` Paeth) followed by `ceil(Columns * Colors * BitsPerComponent / 8)` sample bytes using byte stride `ceil(Colors * BitsPerComponent / 8)` and a virtual zeroed row above row `0`.

## Bi-level, JPEG, and JPEG 2000 image filters

- **`/CCITTFaxDecode`:** defaults to `/K 0` (Group 3 1D; `< 0` Group 4 2D; `> 0` mixed), `/Columns 1728`, `/Rows 0`, `/EndOfBlock true`, `/EndOfLine false`, `/EncodedByteAlign false`, `/DamagedRowsBeforeError 0`, and `/BlackIs1 false` (`0` = black before `/Decode`).
- **`/JBIG2Decode`:** parses headerless 1-bpp JBIG2 segments and prepends shared symbol tables from `/DecodeParms /JBIG2Globals`.
- **`/DCTDecode`:** decodes JPEG with `/ColorTransform` defaulting to `1` (YUV->RGB) on 3-component images and `0` on 4-component CMYK unless overridden by an Adobe APP14 marker.
- **`/JPXDecode`:** allows omitting `/BitsPerComponent` and `/ColorSpace` (explicit `/ColorSpace` overrides codestream metadata), ignores `/Decode`, and uses `/SMaskInData` (`0` ignore alpha, `1` unpremultiplied, `2` premultiplied with `/Matte`; nonzero bans `/SMask`).

## Image XObjects, masking, inline images, and Form XObjects

`/Subtype /Image` XObjects (`Do`) paint inside the `[0, 1] x [0, 1]` unit square with sample `(0, 0)` at top-left `(0, 1)` under the CTM (`corpus/pdf/d07-streams-filters-images.pdf` places a 2×2 `/DeviceRGB` image via `48 0 0 48 72 600 cm`). Samples pack MSB-first and byte-pad each row, supporting `/BitsPerComponent` in `{1, 2, 4, 8, 16}` and `/Interpolate` default `false`. `/Decode` linearly remaps `[0, 2^b - 1]` (default `[0.0 1.0]` per channel, `[0 2^b - 1]` for `/Indexed`, `[0 100 amin amax bmin bmax]` for `/Lab`, and `[0 1]` for `/ImageMask true`).

Masking selects stencil `/ImageMask true` (1-bpp without `/ColorSpace`, painted in current nonstroking colour), hard `/Mask` (1-bpp stream or `2 * n` raw sample colour-key array), or continuous `/DeviceGray` soft `/SMask` with optional `/Matte`; `/SMask` (or nonzero `/SMaskInData`) takes precedence over `/Mask`.

Inline images (`BI ... ID <1 whitespace byte> <data> EI`) accept standard abbreviations (`/W`, `/H`, `/BPC`, `/CS`, `/F`, `/DP`, `/D`, `/IM`, `/I`) and resolve named `/CS` in `/Resources /ColorSpace`; PDF 2.0 introduces `/L` (`/Length`) so parsers read exact byte lengths past embedded `EI` sequences. `/Subtype /Form` XObjects (`/FormType 1`) wrap execution in implicit state save/restore, transform by `/Matrix` (default identity), clip to `/BBox`, and in PDF 2.0 forbid cyclic `Do` calls and require explicit `/Resources`.

## Viewer checklist

- Validate `stream` + `LF` or `CR+LF`, slice exact `/Length` bytes, and deny `/F` external stream reads by default.
- Decode `/Filter` pipelines left-to-right within decompression caps and use per-row PNG tag decoding whenever `/Predictor >= 10`.
- Render `/Subtype /Image` top-down MSB-first onto `[0, 1]^2` with `/SMask` overriding `/Mask`.
- Honor PDF 2.0 `/L` (`/Length`) on `BI..ID..EI` inline images and reject cyclic Form XObject `Do` nesting.
