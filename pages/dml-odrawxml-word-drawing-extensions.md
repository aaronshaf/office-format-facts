---
id: "dml/odrawxml-word-drawing-extensions"
title: "OOXML DrawingML Office Extensions: Word Picture Style, Content Parts, Relative Anchors, and Web Video"
format: "OOXML DrawingML (Office extensions)"
elements: ["pic14:style","pic14:extLst","w14:contentPart","nvContentPartPr","xfrm","bwMode","cNvPr","cNvContentPartPr","pctPosHOffset","pctPosVOffset","sizeRelH","sizeRelV","pctWidth","pctHeight","relativeFrom","anchorId","editId","webVideoPr","embeddedHtml"]
facts: ["dml.odrawxml.wpDrawing.pic14Style","dml.odrawxml.wpDrawing.pic14ExtLst","dml.odrawxml.wpDrawing.wordContentPart","dml.odrawxml.wpDrawing.wordContentPartModel","dml.odrawxml.wpDrawing.wordContentPartBwMode","dml.odrawxml.wpDrawing.wordContentPartNonVisual","dml.odrawxml.wpDrawing.pctPosHOffset","dml.odrawxml.wpDrawing.pctPosVOffset","dml.odrawxml.wpDrawing.sizeRelH","dml.odrawxml.wpDrawing.sizeRelV","dml.odrawxml.wpDrawing.sizeRelFromH","dml.odrawxml.wpDrawing.sizeRelFromV","dml.odrawxml.wpDrawing.anchorId","dml.odrawxml.wpDrawing.editId","dml.odrawxml.wpDrawing.editIdType","dml.odrawxml.wpDrawing.webVideoPr","dml.odrawxml.wpDrawing.webVideoPrHtml","dml.odrawxml.wpDrawing.webVideoPrExtent"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OOXML DrawingML Office Extensions: Word Picture Style, Content Parts, Relative Anchors, and Web Video

**What a viewer does with it:** apply 2010 picture style through the ordinary shape-style path; load Word drawing `contentPart` payloads by relationship; size and place floating anchors from percentage offsets and relative width or height; keep `anchorId` and `editId` as identity and revision keys; and treat `webVideoPr` as a video surface inside the host BLIP.

## Picture style and extension list (2010 picture namespace)

`pic14:style` is a `CT_ShapeStyle` child on a picture. Resolve theme fill, line, effect, and font from it the same way a shape style is resolved. When it is absent, keep the picture's local properties.

`pic14:extLst` is the picture's forward-compatible extension list. Walk known entries and skip unknown ones. The prefix for this namespace belongs in the Markup Compatibility Ignorable list so a reader that does not understand 2010 picture markup still opens the file.

## Word drawing content parts (2010 wordml namespace)

`w14:contentPart` is a `CT_WordContentPart`. It points at a package part whose XML is outside the core WordprocessingML vocabulary. It may sit under `graphicData`, a Word processing group, or a Word processing canvas — the same job as the run-level content part, but inside a drawing tree. Load the related part and paint it as a drawing object.

The model is `nvContentPartPr` (optional), `xfrm` (optional), `extLst` (optional), plus a required `r:id`. Place the payload with `xfrm` when that child exists. If the payload format is unknown, skip the object and keep drawing the rest of the tree.

`bwMode` is an optional black-and-white mode. It changes only how stored colors are shown (color, grayscale, or black-and-white). It does not rewrite the payload. A missing attribute means ordinary color output.

`nvContentPartPr` holds optional `cNvPr` (name, description, hidden) and optional `cNvContentPartPr` (ink locks and comment marking). Neither child changes the painted result.

## Percentage placement and relative size (2010 wordprocessingDrawing namespace)

`pctPosHOffset` is a child of `positionH`. Multiply it against the width of the `relativeFrom` box. `pctPosVOffset` is a child of `positionV`; multiply it against that box's height. Neither value is an EMU `posOffset`.

`sizeRelH` is an optional child of an anchor. When it is present, width is `pctWidth` of the `relativeFrom` region (`ST_SizeRelFromH`) and the absolute `cx` is not used for layout. When it is absent, keep the absolute width. `sizeRelV` is the matching height rule: `pctHeight` of an `ST_SizeRelFromV` region, or the absolute `cy` if the child is missing.

Horizontal `relativeFrom` tokens: `margin` (between left and right margins), `page` (edge to edge), `leftMargin`, `rightMargin`, `insideMargin` (binding side), `outsideMargin` (outer side). Vertical tokens swap in `topMargin` and `bottomMargin` and must not reuse the left/right names. Inside and outside follow the page's binding side.

## Anchor and edit identifiers

`ST_EditId` is four octets written as eight hex digits. Valid values sit above 0 and below `0x80000000`. Reject zero or a high-bit-set value. Re-emit the eight-digit form.

`anchorId` is an optional identity key for the node that carries it. Keep it unchanged across layout; it is not a geometry input.

`editId` is optional on `anchor` or `inline`. It marks that this drawing differs from the matching object in another copy of the document. Changing only nested `txbxContent` text does not count as an object edit. After a geometry or placement change, rewrite the value or drop the attribute. Viewers use it for compare and merge, not for painting.

## Web video (2012 wordprocessingDrawing namespace)

`webVideoPr` describes an online video shown inside the host BLIP. Prefer the playback it describes when the viewer can host the video; otherwise show the still image.

`embeddedHtml` is optional and defaults to empty. Non-empty markup is what gets drawn into the BLIP box. Empty or missing markup means full playback cannot be reconstructed from this element, so do not invent a player.

`w` and `h` are optional unsigned pixel sizes and default to 0. Size the HTML surface to those pixels. If either is missing or zero, fall back to the BLIP's own extent.
