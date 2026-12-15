---
id: "pdf/page-geometry-viewport"
title: "PDF page geometry, viewport transforms, rotation, clipping, and stroke rules"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["MediaBox","CropBox","Rotate","UserUnit","NoZoom","NoRotate","BBox","Matrix","w","SA","Contents","q","Q","Group","BoxColorInfo"]
facts: ["pdf.viewport.yAxisFlipMatrix","pdf.viewport.nonZeroOriginCropBox","pdf.viewport.rotateDimensionSwap","pdf.viewport.userUnitScaling","pdf.viewport.annotNoRotateNoZoom","pdf.viewport.formXObjectBBoxClipOrder","pdf.viewport.hairlineZeroStrokeWidth","pdf.viewport.nonUniformCtmStrokeScaling","pdf.viewport.automaticStrokeAdjustment","pdf.viewport.contentsArrayConcatenation","pdf.viewport.unbalancedQStackRecovery","pdf.viewport.transparencyGroupBoxClipping","pdf.viewport.boxColorInfoGuidelines"]
tests: ["corpus/pdf/d20-page-geometry-viewport.pdf", "corpus/pdf/d02-pages-boxes.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF page geometry, viewport transforms, rotation, clipping, and stroke rules

**What a viewer does with it:** map PDF bottom-left Y-up coordinates with non-zero `/CropBox` origins, `/Rotate` dimension swaps, and `/UserUnit` scaling into screen/canvas space, clip Form XObjects to `/BBox` in Form space, render `0 w` hairlines and `/SA` pixel-snapped borders cleanly, and concatenate `/Contents` arrays with balanced `q`/`Q` recovery.

## Viewport transform, origin offsets, `/Rotate`, and `/UserUnit`

- **Y-axis flip**: for normalized `/CropBox [x0, y0, x1, y1]` at `/Rotate 0`, the screen transform is `[s, 0, 0, -s, -x0*s, y1*s]` so `(x0, y1)` maps to top-left `(0, 0)` and `y_screen = (y1 - y_pdf) * s`.
- **Rotation & scaling**: `/Rotate` (`0`, `90`, `180`, `270` clockwise) swaps viewport width and height on `90`/`270`; `/UserUnit` (default `1.0` = `1/72` in) scales physical dimensions.
- **Annotation pinning**: `/NoZoom` (bit 4) and `/NoRotate` (bit 5) anchor icons at the upper-left of `/Rect` and counter-transform against viewport zoom/rotation.

## Form XObjects, strokes, `/Contents` arrays, and transparency groups

- **Form XObjects**: `Do` saves state, concatenates `/Matrix`, clips to `/BBox` (in Form space), executes the stream, and restores state.
- **Hairlines & `/SA`**: `0 w` renders as a 1-device-pixel hairline; stroke widths transform by the CTM active at `S`/`B`; `/SA true` snaps thin gridlines to uniform pixel widths.
- **Stream arrays & `q`/`Q` recovery**: `/Contents` arrays concatenate with an implicit whitespace boundary while persisting graphics state; viewers ignore underflowing `Q` and unwind unclosed `q` frames at stream end.
- **Transparency groups & prepress boxes**: `/Group` `/I` (isolated) and `/K` (knockout) govern backdrop compositing; `/BoxColorInfo` configures `/CropBox`/`/BleedBox`/`/TrimBox`/`/ArtBox` preview guidelines.

## Viewer checklist

- Subtract `CropBox` `x0`/`y0` offsets before scaling so non-zero-origin pages are never clipped off-canvas.
- Swap viewport width and height when `/Rotate` is `90` or `270` degrees clockwise.
- Render `0 w` as a 1-device-pixel hairline rather than omitting the stroke.
- Unwind unclosed `q` frames at the end of every Form XObject and page stream.
