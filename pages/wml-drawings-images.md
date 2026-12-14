---
id: "wml/drawings-images"
title: "Word drawings and embedded images"
format: "OOXML WordprocessingML"
elements: ["w:drawing","wp:inline","wp:anchor","wp:extent","a:blip"]
facts: ["wml.drawing.root","wml.drawing.inline","wml.drawing.anchor","wml.drawing.extent","wml.drawing.blip","wml.drawing.wrap","wml.drawing.srcRect","wml.drawing.docPr","wml.media.part","wml.drawing.viewer"]
tests: ["corpus/docx/t19-inline-image-drawing.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word drawings and embedded images

**What a viewer does with it:** convert EMU dimensions on `wp:extent` to layout units, resolve embedded media streams from `a:blip`, apply crop fractions, and place graphics inline or wrapped around text.

## Inline vs anchored placement

Inside `w:r`, `w:drawing` contains either `wp:inline` (inline with surrounding text runs) or `wp:anchor` (positioned relative to page, margin, column, or character coordinates). Floating `wp:anchor` elements choose wrap geometry using `wp:wrapNone`, `wp:wrapSquare`, `wp:wrapTight`, `wp:wrapThrough`, or `wp:wrapTopAndBottom`.

## Sizing, media lookup, and cropping

`wp:extent` stores width `cx` and height `cy` in EMU (`914,400` EMU per inch, `12,700` EMU per point, `9,525` EMU per pixel at 96 DPI). `wp:docPr` exposes accessible `name`, `title`, and `descr` text.

`a:blip` inside `pic:blipFill` links binary images via `r:embed` (targeting parts under `/word/media/` declared in `[Content_Types].xml`) or external `r:link`. Optional `a:srcRect` (`l`, `t`, `r`, `b`) crops in thousandths of a percent (`100000 = 100%`; negative expansion padding needs Word confirmation).

## Viewer checklist

- Resolve `a:blip/@r:embed` via the owning story part's `.rels` file.
- Convert `wp:extent` EMU values with exact `914400` EMU/in or `12700` EMU/pt ratios.
- Clamp `a:srcRect` percentages safely and keep `wp:docPr/@descr` for accessibility.
