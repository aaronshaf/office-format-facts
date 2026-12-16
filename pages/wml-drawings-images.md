---
id: "wml/drawings-images"
title: "Word drawings and embedded images"
format: "OOXML WordprocessingML"
elements: ["w:drawing","wp:inline","wp:anchor","wp:extent","a:blip"]
facts: ["wml.drawing.root","wml.drawing.inline","wml.drawing.anchor","wml.drawing.extent","wml.drawing.blip","wml.drawing.wrap","wml.drawing.srcRect","wml.drawing.docPr","wml.media.part","wml.drawing.positionHV","wml.drawing.pic","wml.drawing.anchorWrapNoneColumn","wml.drawing.inlineExtentOverflow","wml.metafile.wmfAldusPlaceableAndMapMode","wml.drawing.viewer"]
tests: ["corpus/docx/t19-inline-image-drawing.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word drawings and embedded images

**What a viewer does with it:** convert EMU dimensions on `wp:extent` to layout units, resolve embedded media streams from `a:blip`, apply crop ratios, and place graphics inline or wrapped around text.

## Inline vs anchored placement

Inside `w:r`, `w:drawing` uses the WordprocessingML Drawing namespace (`http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing`) and holds either `wp:inline` or `wp:anchor`.

- `wp:inline` flows the graphic as an inline glyph on the paragraph line, with unsigned EMU wrap padding (`distT`, `distB`, `distL`, `distR`) and children `wp:extent`, `wp:effectExtent`, `wp:docPr`, `wp:cNvGraphicFramePr`, and `a:graphic`.
- `wp:anchor` floats a graphic relative to page, margin, column, or character coordinates. It carries wrap padding plus placement flags (`simplePos`, `relativeHeight`, `behindDoc`, `locked`, `layoutInCell`, `hidden`, `allowOverlap`) and wraps `wp:simplePos`, `wp:positionH`, `wp:positionV`, `wp:extent`, `wp:effectExtent`, a wrap child (`wp:wrapNone`, `wp:wrapSquare`, `wp:wrapTight`, `wp:wrapThrough`, or `wp:wrapTopAndBottom`), `wp:docPr`, `wp:cNvGraphicFramePr`, and `a:graphic`. With `wp:wrapNone`, the drawing stays out-of-flow (no text wrap); `wp:positionH`/`wp:positionV` `@relativeFrom="column"` resolves against the column margin box, and `behindDoc="1"` still paints behind body text rather than inlining as a glyph.

`wp:positionH` anchors horizontally via `@relativeFrom` (`margin`, `page`, `column`, `character`, `leftMargin`, `rightMargin`, `insideMargin`, `outsideMargin`) and positions using either `wp:align` (`left`, `right`, `center`, `inside`, `outside`) or a mutually exclusive signed EMU `wp:posOffset`. `wp:positionV` mirrors this vertically with `@relativeFrom` (`margin`, `page`, `paragraph`, `line`, `topMargin`, `bottomMargin`, `insideMargin`, `outsideMargin`) and `wp:align` (`top`, `bottom`, `center`, `inside`, `outside`) or signed EMU `wp:posOffset`.

## Sizing, picture payload, media lookup, and cropping

`wp:extent` stores `cx` width and `cy` height in EMU (`914,400` per inch, `12,700` per point, `9,525` per pixel at 96 DPI). In paginated layout, inline drawings and charts (`wp:inline/wp:extent`) preserve their explicit `cx`/`cy` dimensions and overflow into the right margin when wider than the text column rather than clamping to 100% column width. `wp:docPr` exposes `id`, `name`, `title`, `descr`, and `hidden` (read `descr` for accessibility alt text and placeholder labels).

Picture drawings wrap `a:graphicData` (`uri="http://schemas.openxmlformats.org/drawingml/2006/picture"`) around `pic:pic` (`pic:nvPicPr`, `pic:blipFill`, `pic:spPr`), filling the box via `a:stretch` or `a:tile`. Inside `pic:blipFill`, `a:blip` references embedded raster or vector parts under `/word/media/*` (declared by extension `Default` entries in `[Content_Types].xml`) via `r:embed`, or external resources via `r:link`. Legacy embedded WMF metafiles (`image/x-wmf`) may carry a 22-byte Aldus Placeable header (`0x9AC6CDD7` magic, signed `bbox`, and `inch` units-per-inch scaling `twips = (hi - lo) * 1440 / inch`) and map `SetWindowOrg`/`SetWindowExt` into `SetViewportOrg`/`SetViewportExt` independently under `MM_ANISOTROPIC` (`8`) or aspect-preserving under `MM_ISOTROPIC` (`7`). Optional `a:srcRect` (`l`, `t`, `r`, `b`) specifies inward positive crop insets as `%`-suffixed percentages or legacy thousandths of a percent (`100000 = 100%`; negative expansion padding needs confirmation in Microsoft Word).

## Viewer checklist

- Resolve `a:blip/@r:embed` against the owning story part's `.rels` file.
- Convert `wp:extent` and `wp:posOffset` EMU values using exact `914400` EMU/in, `12700` EMU/pt, or `9525` EMU/px ratios.
- Parse both `%`-suffixed and thousandths-of-a-percent `a:srcRect` crop ratios and preserve `wp:docPr/@descr` for accessibility.
