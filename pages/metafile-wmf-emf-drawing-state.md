---
id: "metafile/wmf-emf-drawing-state"
title: "WMF and EMF drawing state: primitives, GDI objects, clipping, paths, text, and blits"
format: "shared"
elements: ["META_POLYLINE","META_POLYGON","META_POLYPOLYGON","META_RECTANGLE","META_ROUNDRECT","META_ELLIPSE","META_ARC","META_CHORD","META_PIE","META_CREATEPENINDIRECT","META_CREATEBRUSHINDIRECT","META_CREATEFONTINDIRECT","META_SETBKMODE","META_SETPOLYFILLMODE","META_SETROP2","META_SETSTRETCHBLTMODE","META_SELECTCLIPREGION","META_INTERSECTCLIPRECT","META_EXCLUDECLIPRECT","META_CREATEPALETTE","META_TEXTOUT","META_EXTTEXTOUT","META_SETTEXTALIGN","META_BITBLT","META_PATBLT","META_ESCAPE","EMR_POLYLINE16","EMR_POLYBEZIERTO","EMR_BEGINPATH","EMR_STROKEANDFILLPATH","EMR_SELECTCLIPPATH","EMR_EXTCREATEPEN","EMR_SETMITERLIMIT","EMR_CREATEDIBPATTERNBRUSHPT","EMR_ARC","EMR_ANGLEARC","EMR_SETARCDIRECTION","EMR_EXTSELECTCLIPRGN","EMR_FILLRGN","EMR_EXTTEXTOUTW","EMR_GRADIENTFILL","EMR_TRANSPARENTBLT","EMR_MASKBLT","EMR_PLGBLT","EMR_SETICMMODE","EMR_COMMENT","EMR_CREATEPALETTE"]
facts: ["metafile.wmfEmfDrawingState.wmfPolyAndShapePrimitives","metafile.wmfEmfDrawingState.wmfGdiObjectCreation","metafile.wmfEmfDrawingState.wmfStateModes","metafile.wmfEmfDrawingState.wmfClipAndPaletteRecords","metafile.wmfEmfDrawingState.wmfTextRecords","metafile.wmfEmfDrawingState.wmfRasterOpsAndEscape","metafile.wmfEmfDrawingState.emfPolyRecordWidths","metafile.wmfEmfDrawingState.emfPathBracketAndRendering","metafile.wmfEmfDrawingState.emfExtendedPensAndBrushes","metafile.wmfEmfDrawingState.emfArcsChordsPiesAndDirection","metafile.wmfEmfDrawingState.emfRegionCombineAndScanlines","metafile.wmfEmfDrawingState.emfGraphicsModeAndAdvancedText","metafile.wmfEmfDrawingState.emfGradientTransparentAndMaskBlits","metafile.wmfEmfDrawingState.emfColorSpaceAndIcm","metafile.wmfEmfDrawingState.emfCommentsAndPrivateData","metafile.wmfEmfDrawingState.emfPaletteAndDibColors","metafile.wmfEmfDrawingState.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WMF and EMF drawing state: primitives, GDI objects, clipping, paths, text, and blits

**What a viewer does with it:** replays the drawing records of a WMF or EMF stream in order, keeping the pen, brush, font, palette, raster-op, text-alignment, clip, and path state that each later record depends on, and converting every coordinate through the active mapping before it paints.

## WMF drawing primitives and coordinate order

Most WMF drawing records store their coordinates as signed 16-bit pairs written in x-then-y order. Polylines and polygons carry a count followed by points, and a polypolygon carries a polygon count, a per-polygon point count, and then all points. Each polygon is closed implicitly.

Rectangles and ellipses store their bounding box in the unusual order bottom, right, top, left. The right and bottom edges are exclusive, which matters when a one-pixel-wide box must not paint past its edge. Round rectangles put a corner width and height ahead of the same box. Arcs, chords, and pies store their end point and start point before the box. Those two points are projected from the ellipse center as rays, and the sweep runs counterclockwise from start to end. None of these explicit-coordinate records reads or moves the current position, which only the move-to and line-to records use.

## GDI object creation: pens, brushes, and fonts

A WMF pen is described by a style, a width whose horizontal component is used, and a color. The defined pen styles are solid, dash, dot, dash-dot, dash-dot-dot, null, and inside-frame. A width of zero or one produces a single-pixel line regardless of mapping mode, so the value is cosmetic rather than scaled.

A brush is a style, a color, and a hatch code. The styles are solid, null (hollow), and hatched, and the hatch codes are horizontal, vertical, forward diagonal, backward diagonal, cross, and diagonal cross.

A font's height is signed. A positive height asks for the full cell height, meaning ascent plus descent. A negative height asks for character height, which leaves out internal leading. Escapement and orientation are in tenths of a degree, counted counterclockwise. Weight runs from 0 to 1000, where 400 is normal and 700 is bold. The character set selects how the face name and the text bytes are interpreted.

## WMF state modes

The background mode is either transparent, which leaves the pixels behind text and hatch fills alone, or opaque, which fills with the background color first. Text and background colors are separate ColorRef values. The polyfill mode is either alternate (even-odd) or winding (non-zero).

The binary raster operation decides how the pen color combines with the destination. Copy-pen is the default, xor-pen toggles pixels, not inverts the destination, and white and black force a constant result. The stretch-blit mode controls how scanlines are combined when a bitmap is shrunk: black-on-white and white-on-black AND or OR the scanlines, color-on-color drops them, and halftone averages them.

## WMF clipping and palette records

Clip changes are applied in record order. Selecting a clip region swaps the clip for an object-table region. Intersect and exclude records adjust the existing clip by a rectangle given in logical coordinates, which pass through the current mapping before they take effect. The palette records create a palette object from a version, an entry count, and per-entry flags with RGB values; selecting it marks the active palette, and realizing it maps those entries onto the device palette.

## WMF text records

The plain text-out record takes a byte string padded to a word boundary, then a y and an x origin. The extended text-out record adds the origin, an option word, an optional rectangle, the string, and an optional array of per-character advances. The option bits are opaque, which fills the rectangle with the background before drawing, and clipped, which clips glyphs to the rectangle.

Text alignment combines vertical, horizontal, and update-position bits, and that combination decides where the origin lands relative to the glyphs. Justification spreads a break extra across the break characters. Character extra adds a fixed advance after every character. When a per-character advance array is present, it replaces the font's own advances.

## WMF raster operations and escape records

A ternary raster operation combines pattern, source, and destination. Common codes include source-copy, pattern-copy, blackness, and whiteness. The bit-block record copies a rectangle from a source bitmap, and the pattern-block record fills a rectangle with the selected brush alone. The escape record carries a function code, a byte count, and function-specific data. The comment escape, the get-technology query, and the PostScript passthrough are the escapes that appear most often. A viewer that does not implement an escape must still skip its byte count so the stream stays aligned.

## EMF poly records in 32-bit and 16-bit forms

Each EMF poly record starts with an inclusive device-unit bounding rectangle. The wide forms carry 32-bit points, and the 16-bit forms, named with a 16 suffix, carry 16-bit points with the same header layout. A poly-bezier needs a point count of three times the segment count plus one, because its first point is the start of the curve. The poly-polyline and poly-polygon forms add a polyline count and per-polyline counts before the point array.

## EMF path brackets and path rendering

Between a begin-path record and an end-path record, drawing records accumulate into a path instead of painting. Close-figure joins the current subpath back to its start. Abort-path discards the bracket. Flatten-path converts curves into line segments, and widen-path replaces the path with the outline the current pen would draw. Stroke-path, fill-path, and stroke-and-fill-path paint the stored path, with fills following the polyfill mode. Select-clip-path turns the path into a clip and combines it using a region mode.

## EMF extended pens and brushes

The extended pen record separates geometric pens from cosmetic pens. A geometric pen has a width in world units and scales with the world transform. A cosmetic pen is always one device pixel wide and is not scaled. The end-cap bits select round, square, or flat caps. The join bits select round, bevel, or miter joins. A miter-limit record sets the largest miter length relative to the pen width, and a miter join that exceeds it is drawn as a bevel. User-style pens take an array of dash and gap lengths in world units.

Brush records cover three forms. A plain brush record gives a style, a color, and a hatch code. A monochrome brush uses a one-bit bitmap in which set bits take the text color and clear bits take the background color. A DIB pattern brush tiles a device-independent bitmap, with a usage value that says how its color table is read.

## EMF arcs, chords, pies, and sweep direction

Arc, chord, and pie records give the bounding rectangle of the full ellipse followed by start and end points that act as rays from the center. The default sweep is counterclockwise. A set-arc-direction record can switch the sweep to clockwise for later arcs, chords, and pies. Arc-to draws a line from the current position to the arc start, then the arc, and leaves the current position at the arc end. Angle-arc takes a center, a radius, a start angle in degrees, and a sweep angle in degrees, and it starts from the current position.

## EMF regions, scanlines, and combine modes

A serialized region is a header followed by an array of scanline rectangles, each with exclusive right and bottom edges. The header records the body size, the rectangle type, the count, and the region's bounding box. The extended clip-region record combines a region with the current clip using one of five modes: and, or, xor, difference, or copy. Offset-clip translates the clip. Fill, frame, invert, and paint region records draw the region with a brush, a frame brush and width, a color inversion, or the current brush.

## EMF graphics mode and advanced text

The map-mode record uses the same mapping codes as WMF. The graphics mode decides whether world transforms apply. In compatible mode they do not, and the only text rotation comes from font escapement. In advanced mode the world transform applies to geometry and text alike, so glyphs turn and shear with it. The extended font-create record carries a logical font with either an extended design-vector payload or a Panose payload, and its face name is UTF-16LE in a fixed 32-code-unit field. The wide text-out record stores UTF-16LE characters, and the narrow form stores bytes that are interpreted through the font's character set.

## EMF gradient, transparent, and mask blits

The gradient-fill record supports horizontal-rectangle, vertical-rectangle, and triangle modes. Each vertex has x and y values plus red, green, blue, and alpha as 16-bit channels, where full intensity is 0xFF00. Triangle mode interpolates across triangles named by index triples. The transparent-blit record uses a color-key ColorRef, and source pixels equal to that key are skipped. The mask-blit record selects between the two halves of a ROP4 code for each pixel according to a one-bit mask. The parallelogram-blit record maps a source rectangle onto a parallelogram defined by three destination points.

## EMF color spaces and ICM

Color-space records create and select color space objects, with a wide-string variant that carries a UTF-16LE profile name. The ICM mode record turns color management off, on, or into a query. Profile records name an ICC profile file with ANSI or UTF-16LE strings and a flag word. When ICM is off, colors pass through without conversion.

## EMF comments, groups, and multiple formats

A comment record carries a data size and a four-byte identifier that selects how the payload is read. The EMF+ identifier marks an embedded EMF+ stream. The GDIC public-comment identifier introduces a nested public comment identifier: begin-group and end-group wrap structural groups that draw nothing, and multiple-formats carries alternate renditions, such as embedded PostScript or PDF data described by format entries, so a viewer can draw a format it supports and otherwise fall back to GDI records.

## EMF palettes and DIB color usage

Palette records create a palette object, resize it, or overwrite a run of entries starting at a given index. A DIB's color table can be explicit RGB quads, 16-bit indices into the selected logical palette, or pixel values that are themselves indices into that palette. A viewer resolves palette-based colors against the palette in effect when the bitmap is drawn.

## Viewer checklist

- Apply every state change in record order, and keep the background mode, polyfill mode, raster op, and stretch-blit mode with the device context they belong to.
- Scale geometric pens with the world transform only in advanced graphics mode, and keep cosmetic pens one device pixel wide.
- Treat WMF rectangle and ellipse right and bottom edges, and EMF scanline edges, as exclusive when working out which pixels are painted.
- Accumulate path brackets separately from paint records, and apply the polyfill mode only when a path is filled.
- Rebuild clip regions from their scanline arrays and combine them with the region mode instead of replacing the clip.
- Skip unknown comment identifiers and escape functions by their byte count so the record stream stays aligned.
