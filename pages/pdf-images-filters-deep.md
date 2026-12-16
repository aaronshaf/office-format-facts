---
id: "pdf/images-filters-deep"
title: "PDF image masking, filter DecodeParms, inline images, and Form XObject keys"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["CCITTFaxDecode","JBIG2Decode","DCTDecode","JPXDecode","LZWDecode","FlateDecode","ASCII85Decode","ASCIIHexDecode","Decode","ImageMask","Mask","SMask","Matte","Alternates","BI","ID","EI","Ref","OPI"]
facts: ["pdf.filter.ccittDecodeParms","pdf.filter.jbig2DecodeParms","pdf.filter.dctColorTransform","pdf.filter.jpxColorSpaceAndSMaskInData","pdf.filter.lzwEarlyChange","pdf.filter.flatePredictors","pdf.filter.ascii85AndHexRules","pdf.image.defaultDecodeArrays","pdf.image.maskingModes","pdf.image.softMaskMatteFormula","pdf.image.alternatesAndInterpolate","pdf.image.inlineAbbreviations","pdf.xobject.formRefAndOpi","pdf.filter.jpxMctAndSyccSubsampling","pdf.filter.jpxProgressionPrecinctOrigin","pdf.filter.jpxExplicitColorSpacePlanes"]
tests: ["corpus/pdf/d18-images-filters-deep.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF image masking, filter DecodeParms, inline images, and Form XObject keys

**What a viewer does with it:** decode CCITT/JBIG2/DCT/JPX/LZW/Flate/ASCII85 filter parameters accurately, apply `/Decode` linear mapping and `/Matte` un-matting for soft-masked images, parse `BI ... ID ... EI` inline image abbreviations, and fall back safely to local proxy streams on `/Ref` Form XObjects.

## Filter `/DecodeParms` edge cases

- **CCITTFaxDecode**: `/K < 0` Group 4, `0` Group 3 1-D (default), `> 0` Group 3 2-D; `/Columns` defaults to 1728; `/BlackIs1` defaults to `false` (1-bits white, 0-bits black).
- **JBIG2Decode**: raw segment organization without file headers; shared symbol dictionaries live in `/JBIG2Globals`.
- **DCTDecode & JPXDecode**: DCT `/ColorTransform` defaults to `1` for 3-component and `0` for 1/4-component, overridden by Adobe APP14 markers (CMYK JPEGs often require inverted `/Decode`). JPX may omit `/ColorSpace` (reading its `colr` box) and supports `/SMaskInData` (0/1/2); however, when an explicit PDF `/ColorSpace` (such as `/DeviceN`) is present, decoded JPX component planes act directly as colorant inputs to that PDF color space / `tintTransform` rather than implicit Gray+Alpha or RGB. Inside the JPEG 2000 codestream, RCT (`5/3`) and ICT (`9/7`) multi-component transforms (MCT) require matching `(XRsiz, YRsiz)`, bit depth, and wavelet type across the first three components (`0, 1, 2`), whereas chroma-subsampled `sYCC` (`EnumCS=18`) disables MCT (`mct=0`) and converts `sYCC` to `sRGB` after upsampling. Under `RPCL`/`PCRL`/`CPRL` progression orders with non-zero `XOsiz`/`YOsiz` and aligned `trx0`, precinct `0` is emitted once at the aligned boundary rather than duplicated.
- **LZWDecode, FlateDecode, ASCII85 & ASCIIHex**: LZW defaults to `/EarlyChange 1`; Flate/LZW support TIFF Predictor 2 and PNG Predictors 10–15; ASCII85 uses `'z'` for four zero bytes and `~>` EOD; ASCIIHex uses `>` EOD and right-pads odd digits with `0`.

## Image `/Decode`, masking, `/Matte`, and inline images

- **Default `/Decode` arrays**: `[0 1]` (Gray/CalGray/Separation/ImageMask), `[0 1 0 1 0 1]` (RGB), `[0 1 0 1 0 1 0 1]` (CMYK), `[0 2^bpc - 1]` (Indexed), `[0 100 a_min a_max b_min b_max]` (Lab).
- **Masking & `/Matte`**: supports 1-bit `/ImageMask` stencils, colour-key `/Mask` arrays, explicit 1-bit `/Mask` streams, and 8-bit `/SMask` streams (un-matting via `c' = m + (c - m) / alpha` when `/Matte` is present).
- **Alternates, Inline Images & Form XObjects**: `/Alternates` supplies `/DefaultForPrinting` images; inline `BI ... ID ... EI` images expand abbreviated keys (`/BPC`, `/CS`, `/F`, `/W`, `/H`, PDF 2.0 `/L`) and filter names (`/Fl`, `/DCT`, `/A85`, etc.); Form XObjects carry `/Ref` (render local proxy when sandboxed), `/Group`, `/StructParents`, and deprecated `/OPI`.

## Viewer checklist

- Honor Adobe APP14 markers and `/Decode` arrays on CMYK JPEGs to avoid inverted colours.
- Feed `/JBIG2Globals` before page segments and default `/BlackIs1` to `false` in CCITT streams.
- Un-matte `/SMask` images with `/Matte` to prevent edge halos.
- Use PDF 2.0 `/L` when present to locate `EI` reliably in inline images.
- Enforce JPX MCT preconditions, upsample subsampled `sYCC` before `sRGB` conversion, emit precinct `0` once at aligned `trx0` in `RPCL`/`PCRL`/`CPRL`, and pass decoded JPX planes into explicit PDF `/ColorSpace` (e.g. `/DeviceN`).
