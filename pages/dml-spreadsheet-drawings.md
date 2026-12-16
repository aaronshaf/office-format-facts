---
id: "dml/spreadsheet-drawings"
title: "SpreadsheetML DrawingML anchors (xdr): worksheet drawings, cell markers, and overlay objects"
format: "ooxml"
elements: ["xdr:wsDr","xdr:twoCellAnchor","xdr:oneCellAnchor","xdr:absoluteAnchor","xdr:from","xdr:to","xdr:col","xdr:colOff","xdr:row","xdr:rowOff","xdr:pos","xdr:ext","xdr:clientData","xdr:sp","xdr:grpSp","xdr:graphicFrame","xdr:cxnSp","xdr:pic","xdr:contentPart","xdr:nvSpPr","xdr:cNvPr","xdr:spPr","xdr:xfrm","xdr:txBody"]
facts: ["dml.xdr.packagingAndRoot","dml.xdr.wsDrAnchorChoice","dml.xdr.twoCellAnchorAndEditAs","dml.xdr.oneCellAndAbsoluteAnchors","dml.xdr.cellMarkerCoordinates","dml.xdr.clientDataFlags","dml.xdr.objectPayloadChoice","dml.xdr.contentPartForeignXml","dml.xdr.nonVisualContainers","dml.xdr.cNvPrAndTypeLocks","dml.xdr.shapeObjectAttributes","dml.xdr.visualChildrenAndXfrm","dml.xdr.coordinateBounds","dml.xdr.gridBoxResolution","dml.xdr.hiddenCollapsedResize","dml.xdr.zOrderAndGraphicFrameHost","dml.xdr.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML drawings (`xdr`)

**What a viewer does with it:** follow the worksheet or chartsheet `drawing` relationship into `xl/drawings/drawingN.xml`, parse `xdr:wsDr`, turn each anchor into an EMU rectangle against the live row/column metric (hidden and collapsed tracks count as zero), then paint the payload in document order.

## Packaging and root

A sheet carries at most one Drawings part (`application/vnd.openxmlformats-officedocument.drawing+xml`, Internal `drawing` relationship). The part root is `xdr:wsDr`. A dangling `r:id` means the sheet has no DrawingML overlay.

`xdr:wsDr` repeats a choice of `xdr:twoCellAnchor`, `xdr:oneCellAnchor`, or `xdr:absoluteAnchor`. Earlier siblings paint behind later ones. Every anchor finishes with required `xdr:clientData`.

## Three anchor modes

- **`xdr:twoCellAnchor`:** `from` then `to` then payload then `clientData`. Optional `@editAs` is `twoCell` (schema default), `oneCell`, or `absolute`. `twoCell` keeps both markers glued to their cells (translate + scale). `oneCell` keeps the start marker and rewrites the end marker so EMU size stays fixed across grid edits. `absolute` rewrites both markers so sheet-origin offset and EMU size stay fixed. A read-only viewer still uses the stored markers as the live box.
- **`xdr:oneCellAnchor`:** `from` + `xdr:ext` (`@cx`/`@cy` EMU). The origin tracks the start cell; width and height come from `ext`.
- **`xdr:absoluteAnchor`:** `xdr:pos` (`@x`/`@y` EMU from the sheet origin) + `xdr:ext`. No cell tracking.

## Cell markers and EMU bounds

`xdr:from` / `xdr:to` are `CT_Marker`: `col`, `colOff`, `row`, `rowOff` in that order.

- `col` is `ST_ColID` (0-based, `>= 0`); `row` is `ST_RowID` (0-based, `>= 0`). Index 0 is column A / the first row. Excel caps columns at 16383 and rows at 1048575.
- `colOff` / `rowOff` are `ST_Coordinate` EMU insets from that cell's left/top. Unqualified range is `-27273042329600..27273042316900`. Excel skips paint when an offset exceeds `20454781742437`.
- `from` pins top-left; `to` pins bottom-right. Excel skips the overlay when top/left is greater than bottom/right.
- `ext` uses `ST_PositiveCoordinate` (`0..27273042316900`).

**Grid resolution:** running X for column `c` is the sum of display widths of columns `0..c-1`; running Y for row `r` is the sum of display heights of rows `0..r-1`. A two-cell box is `(origin(from)+offset, origin(to)+offset)`. A one-cell box is that origin plus `ext`. An absolute box is `pos` plus `ext`.

**Hidden / collapsed tracks:** a row or column with `@hidden` or outline `@collapsed` contributes 0 display size, so two-cell overlays spanning them shrink. `oneCellAnchor` can jump its origin but keeps `ext`. `absoluteAnchor` ignores the grid.

## Client data, payloads, and non-visual metadata

`xdr:clientData/@fLocksWithSheet` and `@fPrintsWithSheet` are booleans whose schema default is `true` (protected-sheet selection lock, and include in print). An empty `clientData` element is not false.

Payload choice (exactly one): `xdr:sp`, `xdr:grpSp`, `xdr:graphicFrame`, `xdr:cxnSp`, `xdr:pic`, `xdr:contentPart`. Groups nest the first five (not `contentPart`). `xdr:contentPart/@r:id` targets an Internal `customXml` part holding non-ECMA XML (MathML / SMIL / SVG); skip an unknown type and keep reading.

Non-visual wrappers (`xdr:nvSpPr`, `nvGrpSpPr`, `nvGraphicFramePr`, `nvCxnSpPr`, `nvPicPr`) each hold `xdr:cNvPr` plus a type-specific `cNv*Pr`. `cNvPr` carries `@id` (unique `ST_DrawingElementId`), `@name`, `@descr`, `@title`, and `@hidden` (omitted = shown). `cNvSpPr/@txBox` marks a dedicated text box. `cNvPicPr/@preferRelativeResize` defaults to `true`. Lock children (`a:spLocks`, `a:picLocks`, …) are editor-only.

## Shape attributes and visual children

On `xdr:sp`: `@macro` (ignore without a macro host), `@textlink` (cell formula feeding visible text; Excel also requires `txBody`), `@fLocksText` (schema default `true`, blocks text edits under sheet protection), `@fPublished` (schema default `false`). `pic` / `cxnSp` / `graphicFrame` carry `macro` and `fPublished`; `pic/@macro` defaults to `""`.

Visual sequence: `sp` is `nvSpPr`, required `spPr`, optional `style` and `txBody`. Pictures require `blipFill` (`@dpi` omitted/0 uses the blip; `@rotWithShape` rotates the fill). Frames require `xdr:xfrm` (`@rot`, `@flipH`, `@flipV`) then `a:graphic`. Child `spPr` wins over conflicting `grpSpPr`. Optional `bwMode` selects a black/white paint path.

Charts on a sheet usually arrive as `xdr:graphicFrame` inside an anchor; `xfrm` composes inside the already-resolved anchor rectangle (a zero `a:ext` still occupies that box).

## Viewer checklist

- Open the unique drawing relationship and parse `xdr:wsDr`.
- Resolve each EG_Anchor to EMU using current display metrics; hidden/collapsed tracks are zero.
- Skip inverted two-cell boxes, out-of-range indices, and `cNvPr/@hidden`.
- Dispatch the payload; skip unknown `contentPart` types without aborting.
- Honor `clientData` print/protect flags; paint later anchors above earlier ones.
