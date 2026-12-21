---
id: "dml/oi29500-wordprocessing-drawing"
title: "WordprocessingML drawing anchors and wrapping geometry: MS-OI29500 notes (Part 1 §20.4)"
format: "Office Open XML WordprocessingML drawing objects (floating anchors, document properties, effect extents, extents, wrapping polygons, and positioning)"
elements: ["anchor","docPr","effectExtent","extent","lineTo","positionV","simplePos","start"]
facts: ["dml.oi29500WordprocessingDrawing.anchorHiddenNotHonored","dml.oi29500WordprocessingDrawing.docPrIdZeroRejected","dml.oi29500WordprocessingDrawing.docPrIdUpperBound","dml.oi29500WordprocessingDrawing.effectExtentEdgeMapping","dml.oi29500WordprocessingDrawing.wrapPolygonLineToCoordinateSpace","dml.oi29500WordprocessingDrawing.wrapPolygonStartCoordinateSpace","dml.oi29500WordprocessingDrawing.positionVParagraphRelativeFrom","dml.oi29500WordprocessingDrawing.crossReferencedPositioningNotes"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# WordprocessingML drawing anchors and wrapping geometry

**What a viewer does with it:** place floating Word drawings using the anchor, identifier, extent, and wrapping-polygon rules Word actually applies, and avoid attribute values that stop Word from loading the file.

## Floating anchors and visibility

Word does not implement the `hidden` flag on `anchor`. The standard says a hidden floating object is not displayed; Word ignores that and keeps drawing the object, and it does not keep the flag when the file is saved. A viewer targeting Word should therefore render the anchor regardless of this attribute.

## Document property identifiers

`docPr/@id` is an unsigned integer. The schema allows zero, but Word refuses to load a file that uses zero, so writers should start identifiers at 1. Word also rejects identifiers above 2147483646, one less than the largest signed 32-bit value. Accept the range 1 through 2147483646 for Word-targeted content.

## Effect extents

The standard's wording for `effectExtent` describes the `l`, `r`, and `t` values as extending the bottom edge. Office instead pushes out the left side by `l`, the right side by `r`, and the upper side by `t`. Compute the effective bounds of a Word drawing with that mapping.

## Wrapping polygon coordinates

`wrapPolygon/lineTo` and `wrapPolygon/start` carry coordinates that the standard describes in EMUs. Office reads both `x` and `y` in a fixed 21600 by 21600 coordinate space instead, so scale those points against that grid.

## Vertical positioning

`positionV/@relativeFrom` is allowed to be `paragraph` by the standard, but Word does not accept that value on this attribute. Restrict Word-targeted output to the values Word accepts.

## Cross-referenced notes

The notes for `extent` and `simplePos` point to the notes for `ext` (Part 1 §21.3.2.10(a)) and `chOff` (Part 1 §20.1.7.2(b)), and the `lineTo` and `start` notes likewise defer to `chOff`. This set does not restate those notes, so follow the references when implementing those elements.

## Viewer checklist

- Ignore `anchor/@hidden` when drawing Word floating objects, and do not expect it to round-trip.
- Reject or avoid `docPr/@id` values of 0 or above 2147483646.
- Apply `effectExtent` `l`, `r`, and `t` to the left, right, and top edges.
- Scale `lineTo` and `start` against the 21600 by 21600 wrapping space.
- Do not emit `positionV/@relativeFrom="paragraph"` for Word.
