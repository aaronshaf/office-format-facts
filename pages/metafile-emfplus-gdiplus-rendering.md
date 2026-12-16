---
id: "metafile/emfplus-gdiplus-rendering"
title: "EMF+ GDI+ rendering: record framing, object table, graphics state, and drawing"
format: "shared"
elements: ["EmfPlusHeader","EmfPlusEndOfFile","EmfPlusObject","EmfPlusBrush","EmfPlusPen","EmfPlusPath","EmfPlusRegion","EmfPlusImage","EmfPlusBitmap","EmfPlusImageAttributes","EmfPlusFont","EmfPlusStringFormat","EmfPlusDrawString","EmfPlusDrawDriverString","EmfPlusDrawLines","EmfPlusFillPolygon","EmfPlusDrawPath","EmfPlusFillPath","EmfPlusSave","EmfPlusRestore","EmfPlusBeginContainer","EmfPlusEndContainer","EmfPlusSetWorldTransform","EmfPlusMultiplyWorldTransform","EmfPlusSetPageTransform","EmfPlusSetClipRect","EmfPlusSetClipPath","EmfPlusSetClipRegion","EmfPlusSetCompositingMode","EmfPlusSetTextRenderingHint"]
facts: ["metafile.emfplusGdiplus.recordHeader","metafile.emfplusGdiplus.headerVersionAndDpi","metafile.emfplusGdiplus.objectTableAndContinuation","metafile.emfplusGdiplus.brushTypes","metafile.emfplusGdiplus.penDataFlags","metafile.emfplusGdiplus.pathPointTypesAndCompression","metafile.emfplusGdiplus.regionNodeTree","metafile.emfplusGdiplus.imageAndBitmapData","metafile.emfplusGdiplus.imageAttributes","metafile.emfplusGdiplus.fontAndStringFormat","metafile.emfplusGdiplus.drawStringAndDriverString","metafile.emfplusGdiplus.drawingPrimitivesAndCompression","metafile.emfplusGdiplus.graphicsStateStackAndContainers","metafile.emfplusGdiplus.transformStackAndPageUnits","metafile.emfplusGdiplus.clippingRecordsAndCombine","metafile.emfplusGdiplus.renderingQualityAndCompositing","metafile.emfplusGdiplus.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# EMF+ GDI+ rendering: record framing, object table, graphics state, and drawing

**What a viewer does with it:** walks EMF+ records by their declared sizes, stores brushes, pens, paths, regions, images, fonts, and string formats in a fixed object table, and replays drawing, text, transform, clip, and quality records in order so that the output matches what the GDI+ graphics model would produce.

## Record header and framing

Every EMF+ record begins with a 12-byte header. The first two bytes give the record type, which sits in a `0x4000` range, so the header record is `0x4001` and the end-of-file record is `0x4002`. A two-byte flags word follows, whose meaning depends on the record. A four-byte total size counts the header and any padding, and a four-byte data size counts only the payload. Records are laid out on four-byte boundaries. A reader advances by the total size to reach the next record and limits payload reads by the data size, so a malformed payload cannot read into its neighbor.

## Header, version, and device context

The header record reports a GDI+ graphics version. Revision 1.1 adds record types and fields that a 1.0 header does not promise, so a viewer should only interpret those when the header reports 1.1. The header's flags say whether the device context is a display, which sets the reference resolution to the screen, or a printer or other non-display device. The logical DPI fields give the resolution used to convert pixel and inch units. An EMF+ Dual stream interleaves GDI fallback records with EMF+ records, and the viewer chooses which to draw. An EMF+ Only stream has no fallback, so it has to be rendered entirely from EMF+ records.

## Object table and continued objects

EMF+ keeps 64 object slots, numbered 0 to 63 and taken from the low byte of an object record's flags. The object type sits in bits 8 to 14 and identifies a brush, pen, path, region, image, font, string format, image attributes set, or custom line cap. Setting the high bit marks a continued object. The first piece then starts with a four-byte total size, and later pieces append payload until that total is reached. Storing an object into an occupied slot replaces what was there, so drawing records refer to objects by slot, not by the order in which they were defined.

## Brush types

A solid brush holds one ARGB color. A hatch brush holds a hatch style with foreground and background colors. A texture brush holds a wrap mode, an embedded image, and an optional transform. A linear gradient holds a rectangle, a start and end color, a wrap mode, and optionally a transform, blend factors, preset colors, and gamma correction. A path gradient holds a center point and color, surrounding colors, a boundary path or point list, and focus scales.

## Pen data and stroke attributes

A pen's optional fields are controlled by a bitmask. Each bit announces one field: transform, start cap, end cap, join, miter limit, line style, dash cap, dash offset, dash array, non-center alignment, compound line array, and custom start and end caps. A reader consumes optional fields in bit order and skips any field whose bit is clear. The pen's unit type scales its width and dash lengths.

## Path points and fill modes

Each path point has a type byte. The low four bits give the kind: start is 0, line is 1, and Bezier is 3. The high bits are flags for dash mode, path marker, and close-subpath. Points can be relative to the previous point, and coordinates can be int16 values or float32 values, depending on the compression bits. The path also records its fill rule, alternate or winding.

## Regions as boolean trees

A region is a binary tree written in prefix order. An interior node names a boolean operation (and, or, xor, exclude, or complement) and is followed by its left and right subtrees. Leaves are a rectangle, a path, the empty region, or the infinite region. A viewer rebuilds the tree recursively and evaluates the boolean combination once the whole tree is known.

## Images and bitmaps

An image is either a bitmap or a metafile. A bitmap is either uncompressed pixels, described by a stride and a pixel-format value such as 32-bit ARGB, or compressed bytes in an encoded format that a decoder must read. The stride is the byte distance between rows, and it can be larger than the row width times the pixel size, so rows must be read by stride.

## Image attributes

Image attributes set how an image is drawn when it is used. The wrap mode is tile, tile flipped horizontally, tile flipped vertically, tile flipped in both directions, or clamp. A clamp color fills pixels outside the source in clamp mode. An object-clamp flag limits sampling to the bounds of the object. Optional hooks include a color remap table, a 5-by-5 color matrix, a gamma adjustment, and a chroma-key range. The draw-image and draw-image-points records refer to an attribute set by slot.

## Fonts and string formats

A font record gives an em size, the unit that size is in, a style word (bold, italic, underline, strikeout), and a UTF-16LE family name. A string format record holds flags for right-to-left, vertical direction, no wrapping, no clipping, and a line limit. It also gives horizontal and line alignment, hotkey-prefix handling, a trimming mode (none, character, word, or the ellipsis variants), and an optional list of tab stops.

## Draw string and draw driver string

The draw-string record uses a layout rectangle, a font slot in the low byte of its flags, a string format slot, and a UTF-16LE string. Bit 15 of its flags decides how the payload brush identifier is read: when set, it is an inline ARGB color; when clear, it names a brush slot. The driver-string record places each glyph at its own x and y position and may apply a 2-by-3 matrix to all positions. Its option bits say whether the codes are Unicode code points to look up in the font's character map or glyph indices to use directly.

## Drawing primitives and coordinate compression

The primitive records include lines, polygons, rectangles, ellipses, arcs, pies, Bezier curves, closed curves, and paths, each in a stroke form or a fill form. Bit 14 of the flags selects the coordinate width: set means int16, clear means float32. On fill records, bit 15 selects whether the payload brush identifier is an inline ARGB value or a brush slot, while stroke records name a pen slot in the low byte of the flags. The record name, not the color source, decides whether the shape is stroked or filled.

## Save, restore, and containers

Save and restore records push and pop the graphics state under a stack identifier. Begin-container records come in two forms. One carries a destination rectangle, a source rectangle, and a page unit, which maps the source onto the destination and isolates units inside the container. The other inherits the current mapping. End-container closes the container with its matching identifier and restores the state it saved. The reset-world-transform record returns the world transform to identity and leaves the clip and page transform alone.

## Transforms and page units

The set-world-transform record replaces the world matrix with a supplied 2-by-3 matrix. The multiply record combines a matrix with the current one, applying it after the current matrix when bit 13 is set and before it otherwise. Translate, scale, and rotate records each compose one elementary transform. The page-transform record sets a page scale and a page unit, which is one of display, pixel, point, inch, document, or millimeter. World coordinates pass through the world matrix first, and then the page transform converts page units to device units.

## Clipping and combine modes

A clip can come from a rectangle, a path, or a region. Its combine mode is stored in bits 8 to 11 of the flags and is one of replace, intersect, union, xor, exclude, or complement. The offset-clip record translates the current clip without changing its shape, and the reset-clip record removes the clip entirely.

## Rendering quality and compositing

The quality records control edge smoothing, text rendering, interpolation for scaled images, pixel offset, compositing, and compositing quality. Text rendering hints range from the system default through single-bit and anti-aliased forms, including ClearType grid fit. Interpolation ranges from low-quality nearest-neighbor sampling to high-quality bicubic. The compositing mode is either source-over, which blends with the destination, or source-copy, which replaces it. The rendering-origin record sets the origin used to align dither and hatch patterns. A viewer may approximate the edge and interpolation settings, but source-copy must still replace destination pixels.

## Viewer checklist

- Read each EMF+ record header as 12 bytes, advance by the total size, and bound payload reads by the data size.
- Gate version-specific records on the header version, and use the header's logical DPI when converting pixel-based units.
- Assemble continued objects in full before storing them in one of the 64 slots, and resolve brush, pen, path, region, and font references by slot.
- Decode points with the coordinate-width bit, and read path point types from their low nibble, closing subpaths only where the close flag is set.
- Apply transforms, page units, containers, and clips in record order, and combine clips using their combine mode.
- Take the brush or pen color from the inline ARGB value or the referenced object as the S bit indicates, and place driver-string glyphs at their explicit positions.
