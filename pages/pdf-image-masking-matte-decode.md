---
id: "pdf/image-masking-matte-decode"
title: "PDF image masking (/ImageMask, /Mask, /SMaskInData), /Matte un-blending, and /Decode"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["ImageMask","Mask","SMask","SMaskInData","Matte","Decode","Interpolate","JBIG2Globals","JPXDecode"]
facts: ["pdf.imgmask.mattePreblendUndo","pdf.imgmask.imageMaskPolarity","pdf.imgmask.colorKeyMasking","pdf.imgmask.explicitStencilMask","pdf.imgmask.smaskInDataJpx","pdf.imgmask.decodeArrayMapping","pdf.imgmask.cmykJpegAdobeApp14Invert","pdf.imgmask.jbig2SingleBitImplicit","pdf.imgmask.jpxColorSpaceFallback","pdf.imgmask.interpolateDefaultFalse","pdf.imgmask.unitSquareYAxisFlip","pdf.imgmask.smaskOverridesMask","pdf.imgmask.doInheritsBlendModeAndClip","pdf.imgmask.viewerChecklist"]
tests: ["corpus/pdf/d07-streams-filters-images.pdf","corpus/pdf/d18-images-filters-deep.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF image masking (`/ImageMask`, `/Mask`, `/SMaskInData`), `/Matte` un-blending, and `/Decode`

**What a viewer does with it:** un-matte `/Matte` pre-blended soft-mask images, test colour-key `/Mask` ranges on raw samples before `/Decode`, align mismatched-resolution stencil masks onto the `[0, 1] x [0, 1]` unit square, and decode JPEG APP14 CMYK, JBIG2 globals, and JPX embedded colour/opacity channels accurately.

## Masking, `/Matte`, and `/SMaskInData`

- **`/Matte` un-blending**: when `/SMask` carries `/Matte [m_0 ...]`, recover un-preblended colour `c = m + (c' - m) / alpha` (`alpha > 0`) before compositing so semi-transparent edges do not show dark or white halos.
- **`/ImageMask`, `/Mask`, and `/SMaskInData`**: `/ImageMask true` (`BPC = 1`, no `/ColorSpace`) paints the current fill colour at `0` and leaves `1` transparent under default `/Decode [0 1]` (reversed by `[1 0]`). Colour-key `/Mask [min max ...]` tests raw integer samples **before** `/Decode`. Explicit `/Mask` streams may have different dimensions from the parent image and share the same `[0, 1] x [0, 1]` unit square. `/SMask` overrides `/Mask` if both appear; `/SMaskInData` `1` reads straight JPX alpha, while `2` is pre-blended against `/Matte` and needs `c = m + (c' - m) / a` before compositing; either nonzero value overrides `/SMask`. `/Interpolate` defaults to `false` when omitted.

## `/Decode`, coordinates, and codec quirks

- **`/Decode`, unit square & state inheritance**: linear mapping `D_min + x * (D_max - D_min) / (2^BPC - 1)`, defaulting to `[0 1]` for Device/Cal/ICC and `[0 2^BPC - 1]` for `/Indexed`. Image row 0 sits at `y = 1` descending to `y = 0`; `/Interpolate` defaults to `false`. Every raster Image XObject painted via `Do` inherits the active ExtGState `/BM` blend mode, non-stroking alpha `/ca`, and active clipping path (`W`/`W* n` or Form `/BBox`).
- **Codec rules**: coordinate Adobe `APP14` CMYK/YCCK JPEG inversion with `/Decode [1 0 1 0 1 0 1 0]` to avoid double-inversion; `/JBIG2Decode` is implicitly 1-bit monochrome and may require `/DecodeParms /JBIG2Globals`; `/JPXDecode` falls back to its embedded `colr` box when PDF `/ColorSpace` is omitted.

## Viewer checklist

- Undo `/Matte` pre-blending via `c = m + (c' - m) / alpha` before compositing soft-masked images.
- Evaluate colour-key `/Mask [min max ...]` on raw integer samples before applying `/Decode`.
- Use `[0 2^BPC - 1]` default `/Decode` for `/Indexed` images and honour `/ImageMask` `[0 1]` vs `[1 0]` polarity.
- Pass `/JBIG2Globals` for `JBIG2Decode`, fall back to JPX `colr` boxes when `/ColorSpace` is omitted, and avoid double-inverting `APP14` CMYK JPEGs.
