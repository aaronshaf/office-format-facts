---
id: "pdf/graphics-ctm"
title: "PDF coordinate spaces, the current transformation matrix, and graphics state"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["cm","q","Q","w","J","j","M","d","ri","W","W*","n","Do","Matrix","BBox","Image","Form XObject"]
facts: ["pdf.graphics.userSpaceUnits","pdf.graphics.matrixForm","pdf.graphics.cmPreMultiply","pdf.graphics.qQStack","pdf.graphics.lineDefaults","pdf.graphics.zeroWidthLine","pdf.graphics.colourDefaults","pdf.graphics.clipAfterPaint","pdf.graphics.imageUnitSquare","pdf.graphics.formMatrixBBox","pdf.graphics.initialCTM","pdf.graphics.dashPhase","pdf.graphics.renderingIntentDefault","pdf.graphics.ctmSemanticsDelta20"]
tests: ["corpus/pdf/d03-graphics-ctm.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF coordinate spaces, the CTM, and graphics state

**What a viewer does with it:** keep one current transformation matrix (CTM) and a graphics-state stack, compose every `cm` and form `Matrix` onto the CTM in the right order, and map each path, glyph, and image through it to device pixels.

## Coordinates and matrix form

The default user space has its origin at the lower left with y increasing upward, and one unit is 1/72 inch when `UserUnit` is 1. Every transform is a six-number array `[a b c d e f]`, and a point `(x, y)` maps to `(a·x + c·y + e, b·x + d·y + f)`. The same form serves the CTM, the text matrix, and form `Matrix` entries.

## Composition order

`cm` replaces the CTM with its operand multiplied by the previous CTM. The new transform is therefore applied to points first, and later `cm` operators are applied outside the earlier ones. Reversing this order is the most common transform error in interpreters.

## Graphics state stack

`q` saves the graphics state (CTM, clip, colours, line parameters, and text state parameters); `Q` restores it. The text matrix and text line matrix are not part of the saved state. A restore that brings back the CTM but leaves the clip in place is a frequent cause of content escaping its clip.

## Defaults

Line width 1, butt cap (0), miter join (0), miter limit 10, and a solid dash. Fill and stroke colours start as DeviceGray black. Rendering intent defaults to RelativeColorimetric and affects only colour conversion.

## Line width and dash phase

A width of 0 requests the thinnest line the device can draw, normally one pixel, and must not be scaled to zero. The `d` operator takes a dash array and a phase; an empty array is solid, and the array repeats along the path starting at the phase offset.

## Clipping

`W` and `W*` set a pending clip that takes effect only after the next painting operator, including `n`, which paints nothing. Each new clip intersects with the one already in force.

## Images and forms

An image occupies the unit square of user space and is placed entirely by the CTM; a negative `d` term flips it vertically. A form XObject's `Matrix` (default identity) maps form space into the current user space; `Do` multiplies that matrix onto the CTM before running the form, and the form's `BBox` clips in form space.

## Initial transform

The viewer sets the starting CTM from the page box, `UserUnit`, and `Rotate` so the default user space fits the device. ISO 32000-1 maps display through `CropBox` (`MediaBox` if `CropBox` is absent), but the exact box used for the device origin is still a viewer choice. Poppler 24.02 `pdfinfo` reports `CropBox` as page size while `pdftoppm` rasters `MediaBox`; Acrobat and pdf.js still need measuring.

## Version note

The CTM order, the form `Matrix` rule, and the unit-square image mapping are expected to carry from PDF 1.7 to PDF 2.0 unchanged. The clause numbers moved, so the comparison needs a clause-by-clause pass.

## Viewer checklist

- Compose `cm` as `M × CTM`, and apply the form `Matrix` on `Do` in the same way.
- Save and restore the clip with the CTM on `q` and `Q`.
- Apply `W` or `W*` only after the following painting operator.
- Map a zero line width to one device pixel without scaling.
- Treat the initial CTM as a per-viewer mapping from page box, `UserUnit`, and `Rotate`.
