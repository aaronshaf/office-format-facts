---
id: "metafile/wmf-emf"
title: "Windows Metafiles (WMF, EMF, and EMF+)"
format: "Windows Metafiles (WMF / EMF / EMF+)"
elements: ["META_PLACEABLE","META_HEADER","META_EOF","EMR_HEADER","EMR_EOF","EMR_COMMENT","EmfPlusHeader","EmfPlusObject"]
facts: ["metafile.wmf.placeableHeader","metafile.wmf.recordFramingAndEof","metafile.wmf.mapModesAndWindowViewport","metafile.wmf.dibAndObjectTable","metafile.emf.headerAndSignature","metafile.emf.recordFramingAndEof","metafile.emf.worldTransformModes","metafile.emf.dcStackAndClipping","metafile.emf.stockObjectsAndHandles","metafile.emf.extTextOutAndAlignment","metafile.emf.rasterAndAlphaBlend","metafile.emfplus.commentContainerAndDualMode","metafile.emfplus.objectTableAndTypes","metafile.emfplus.drawingAndUnits","metafile.viewer.checklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Windows Metafiles (WMF, EMF, and EMF+)

**What a viewer does with it:** inspect headers to distinguish WMF, EMF, and dual-mode EMF+ streams, walk framed records until EOF while tracking transforms, clipping, and object tables, and render vector paths, aligned text, DIBs, and alpha-blended images.

## WMF framing, coordinate mapping, and object table

A placeable WMF begins with a 22-byte `META_PLACEABLE` header identified by little-endian magic `0x9AC6CDD7`. It carries a signed 16-bit bounding box `(left, top, right, bottom)`, a `uint16` `inch` scale (logical units per inch, so `twips = (hi - lo) * 1440 / inch`), and a 16-bit XOR checksum across its first ten `uint16` words.

`META_HEADER` follows any `META_PLACEABLE` header and precedes drawing records. Each WMF record starts with a 6-byte header: a `uint32` `Size` measured in 16-bit `uint16` words followed by a `uint16` `Function` opcode. `META_EOF` (`0x0000`) ends the stream.

`META_SETMAPMODE` picks one of eight mapping modes: `MM_TEXT` (`1`), `MM_LOMETRIC` (`2`), `MM_HIMETRIC` (`3`), `MM_LOENGLISH` (`4`), `MM_HIENGLISH` (`5`), `MM_TWIPS` (`6`), `MM_ISOTROPIC` (`7`, aspect-preserving uniform scaling), and `MM_ANISOTROPIC` (`8`, independent x/y scaling). `META_SETWINDOWORG`, `META_SETWINDOWEXT`, `META_SETVIEWPORTORG`, and `META_SETVIEWPORTEXT` anchor and scale logical coordinates into device space.

`META_DIBSTRETCHBLT` and `META_STRETCHDIB` carry inline device-independent bitmaps (`BITMAPINFOHEADER`, optional palette, and pixels) with source/destination rectangles. `META_CREATE*` records populate the lowest free 0-based slot in the GDI object table, and `META_DELETEOBJECT` releases a slot for reuse.

## EMF headers, transforms, state, text, and rasters

An EMF stream opens with `EMR_HEADER` (`0x00000001`), verified by the 4-byte signature `0x464D4520` (`" EMF"`). It reports `rclBounds` in device pixels, `rclFrame` in `0.01 mm` hi-metric units (`1 mm = 56.6929 twips`, `2540` units per inch), `szlDevice`, `szlMillimeters`, `nRecords`, `nBytes`, and `nHandles`, with optional Extension1 (`cbPixelFormat`) and Extension2 (`szlMicrometers`) fields when the header size covers them.

Every EMF record starts with an 8-byte header: `uint32` `Type` and `uint32` `Size` in bytes (a multiple of 4 and at least `8`). `EMR_EOF` (`0x0000000E`) terminates the stream.

`EMR_SETWORLDTRANSFORM` loads a 2x3 IEEE `float32` `XFORM` `(eM11, eM12, eM21, eM22, eDx, eDy)`. `EMR_MODIFYWORLDTRANSFORM` updates it using `MWT_IDENTITY` (`1`), `MWT_LEFTMULTIPLY` (`2`), or `MWT_RIGHTMULTIPLY` (`3`).

`EMR_SAVEDC` pushes graphics state and `EMR_RESTOREDC` pops relative frames when given a negative `iRelative` (such as `-1`). Clipping updates via `EMR_BEGINPATH` / `EMR_ENDPATH` / `EMR_SELECTCLIPPATH` or rectangle operations `EMR_INTERSECTCLIPRECT` and `EMR_EXCLUDECLIPRECT`.

`EMR_SELECTOBJECT` interprets `ihObject` bit 31 (`>= 0x80000000`) as a built-in stock object (`WHITE_BRUSH = 0x80000000` through `DEFAULT_GUI_FONT = 0x80000011`), whereas values `< 0x80000000` index the explicit 1-based metafile handle table.

Text output via `EMR_EXTTEXTOUTW` (UTF-16LE) or `EMR_EXTTEXTOUTA` supports `ETO_OPAQUE` (`0x02`), `ETO_CLIPPED` (`0x04`), and an optional per-character `dx` advance array. `EMR_SETTEXTALIGN` configures vertical (`TA_TOP`, `TA_BOTTOM`, `TA_BASELINE`), horizontal (`TA_LEFT`, `TA_CENTER`, `TA_RIGHT`), and cursor (`TA_UPDATECP`) alignment.

Raster transfers use `EMR_STRETCHDIBITS` and `EMR_BITBLT` for DIB/bitmap blits, while `EMR_ALPHABLEND` composites images using `AC_SRC_OVER` and optional `AC_SRC_ALPHA` premultiplied alpha.

## EMF+ comment embedding, object table, and drawing

EMF+ records ride inside `EMR_COMMENT` (`0x00000046`) records tagged with `CommentIdentifier = 0x2B464D45` (`"EMF+"`). Bit 0 of `EmfPlusHeader` `EmfPlusFlags` distinguishes `EMF+ Dual` (which pairs GDI EMF fallback records with EMF+ records) from `EMF+ Only`.

`EmfPlusObject` populates a 64-slot indexed table (`0..63`) holding `Brush`, `Pen`, `Path`, `Region`, `Image`, `Font`, `StringFormat`, `ImageAttributes`, and `CustomLineCap` objects. Setting continuation flag bit 15 (`0x8000`) splits oversized object payloads across consecutive records.

EMF+ specifies colors as 32-bit `ARGB` integers and coordinates using `UnitType` (`UnitWorld = 0`, `UnitDisplay = 1`, `UnitPixel = 2`, `UnitPoint = 3`, `UnitInch = 4`, `UnitDocument = 5`, `UnitMillimeter = 6`), driving core drawing records `EmfPlusFillPath`, `EmfPlusDrawPath`, `EmfPlusDrawString`, and `EmfPlusDrawImagePoints`.

## Viewer checklist

- Detect `META_PLACEABLE` (`0x9AC6CDD7`), `EMR_HEADER` (`0x464D4520`), or embedded `EMF+` (`0x2B464D45`), skipping GDI fallback records when rendering an `EMF+ Dual` stream via EMF+.
- Walk word-sized WMF records or 4-byte-aligned EMF records through `META_EOF` / `EMR_EOF` while tracking the DC stack, world/window-viewport transforms, and clip paths.
- Maintain WMF lowest-free object slots, EMF 1-based handles vs `>= 0x80000000` stock objects, and EMF+ 64-slot objects before painting paths, text, DIBs, and alpha-blended rasters.
