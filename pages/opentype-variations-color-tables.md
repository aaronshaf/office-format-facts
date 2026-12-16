---
id: "opentype/variations-color-tables"
title: "OpenType variable font interpolation, STAT style naming, color fonts, bitmap strikes, and name/post tables"
format: "shared"
elements: ["fvar","avar","ItemVariationStore","VariationRegionList","ItemVariationData","DeltaSetIndexMap","HVAR","VVAR","MVAR","gvar","STAT","CPAL","COLR","SVG ","CBLC","CBDT","sbix","name","post"]
facts: ["opentype.variation.fvarAxesAndInstances","opentype.variation.avarSegmentMaps","opentype.variation.ivsRegionTents","opentype.variation.ivsDeltaSetsAndIndexMap","opentype.variation.hvarVvarMetricDeltas","opentype.variation.mvarGlobalMetricTags","opentype.variation.gvarTupleVariations","opentype.variation.statDesignAxesAndValues","opentype.variation.cpalPaletteRecords","opentype.variation.colrVersion0Layers","opentype.variation.colrVersion1PaintGraph","opentype.variation.svgDocumentGlyphRanges","opentype.variation.bitmapStrikesCbdtSbix","opentype.variation.nameFamilyPrecedence","opentype.variation.postVersionTwoGlyphNames","opentype.variation.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenType variable font interpolation, STAT style naming, color fonts, bitmap strikes, and name/post tables

**What a viewer does with it:** maps a requested location through `fvar` and `avar` into normalized space, evaluates the variation store to get outline and metric deltas, names styles from `STAT` and `name`, and paints glyphs from `CPAL` with `COLR`, `SVG `, or bitmap strikes.

## fvar axes and named instances

`fvar` declares variation axes. The registered tags are `wght` (weight), `wdth` (width), `ital` (italic toggle), `slnt` (slant), and `opsz` (optical size). Each axis record stores a minimum, default, and maximum as Fixed 16.16 values in user space, and a name identifier. An axis flagged `HIDDEN_AXIS` (0x0001) still interpolates but is not meant as a user control.

Named instances each give a coordinate per axis and a `subfamilyNameID` label. A `postScriptNameID` is present only when the instance record is sized to include it.

## avar segment maps

`avar` maps default-normalized coordinates in [-1.0, 1.0] to modified normalized coordinates with a piecewise-linear table per axis. Pairs are F2Dot14 values. Every map must include the anchors -1.0 to -1.0, 0.0 to 0.0, and 1.0 to 1.0. The from-coordinates increase strictly and the to-coordinates never decrease.

## Item variation store: regions and deltas

An `ItemVariationStore` (IVS) defines regions as per-axis tent functions, each with a start, peak, and end coordinate in F2Dot14. An axis contributes 1 at its peak and falls linearly to 0 at start and end. An axis with a zero peak contributes 1 everywhere. A region's scalar is the product of its axis contributions.

`ItemVariationData` sub-tables list the regions they use and hold one delta set per item, with one delta per listed region. The high bit of `wordDeltaCount` selects 32-bit words for the leading columns, and the remaining columns are 8-bit. Deltas are signed. A `DeltaSetIndexMap` translates an item index into an outer index (which sub-table) and an inner index (which delta set). When the map is absent, the item index is used directly.

## HVAR and VVAR metric deltas

`HVAR` supplies deltas for advance width, left side bearing, and right side bearing. `VVAR` supplies the vertical equivalents: advance height, top and bottom side bearings, and vertical origin. Each metric has its own optional mapping; a missing mapping means the glyph ID is the delta set index for that metric.

## MVAR global metric tags

`MVAR` holds value records, each with a four-character tag and the outer and inner delta set indices that supply its delta. Horizontal tags are `hasc`, `hdsc`, and `hlgp` (ascender, descender, line gap). Vertical tags are `vasc`, `vdsc`, and `vlgp`. Decoration tags are `undo`/`unds` (underline offset and size) and `stro`/`strs` (strikeout offset and size). Style tags cover `xhgt` and `cpht` (x-height and cap height) and the `sb` and `sp` families for subscript and superscript sizes and offsets.

## gvar tuple variations

`gvar` gives each glyph a set of tuple variations. Each tuple header has a data size and either an index into the shared tuples or an embedded peak tuple. Flags indicate an intermediate region (start and end tuples) and private point numbers; otherwise point numbers are shared. Every glyph carries four phantom points, left and right for horizontal metrics and top and bottom for vertical metrics, so advance deltas use the same mechanism as outline points.

Contour points that a tuple does not name are inferred by interpolating between the nearest touched points on the same contour (IUP). Skipping this step leaves untouched points at their default positions and bends curves on heavy instances.

## STAT design axes and axis values

`STAT` lists design axes with tags, name identifiers, and ordering. Axis values come in four formats: a single value with a name (1), a nominal value with a covered range (2), a value with a linked value for a related style (3), and several axes at once naming a combined location (4).

Two flags refine naming. `OLDER_SIBLING_FONT_ATTRIBUTE` (0x0001) marks a name an older sibling in the family already carries. `ELIDABLE_AXIS_VALUE_NAME` (0x0002) marks a name that may be dropped from a composed label. `elidedFallbackNameID` provides a label when every value in a style is elidable.

## CPAL palettes

`CPAL` holds a count of entries per palette, a count of palettes, and a flat array of color records. Each color is four bytes in blue, green, red, alpha order. Version 1 adds a per-palette type word (`USABLE_WITH_LIGHT_BACKGROUND` 0x0001 and `USABLE_WITH_DARK_BACKGROUND` 0x0002), name identifiers for palette labels, and labels for individual entries. The index 0xFFFF is the text foreground color, not a stored value.

## COLR version 0 layers

A version 0 `COLR` table maps each base glyph to a run of `LayerRecord` entries. Each layer names a glyph and a palette index. Layers are drawn in array order, each as a flat outline in one color, so later layers sit on top. A palette index of 0xFFFF selects the foreground color.

## COLR version 1 paint graph

Version 1 replaces flat layers with a directed graph of Paint tables. A `BaseGlyphList` entry points at the root paint for each base glyph, and a `LayerList` supplies shared layer runs. A `ClipList` bounds paints with clip boxes.

Paint kinds cover palette fills (`PaintSolid`, with optional variable alpha), three gradient types (`PaintLinearGradient`, `PaintRadialGradient`, `PaintSweepGradient`), outline clipping (`PaintGlyph`), reuse of another base glyph's graph (`PaintColrGlyph`), affine transforms (`PaintTransform`, with Translate, Scale, Rotate, and Skew forms), layer runs (`PaintColrLayers`), and compositing with Porter-Duff or blend modes (`PaintComposite`). The graph must be acyclic. A viewer should track visited paints while walking so a malformed reference cannot recurse forever.

## SVG document glyph ranges

The `SVG ` table holds an `SVGDocumentList`. Each entry covers a range of glyph IDs and points at one document, which is UTF-8 XML or gzip-compressed XML. The coordinate system is y-down, scaled by `unitsPerEm`, with the baseline at y equals 0 and the glyph origin at x equals 0. Fills may use `currentColor` (the text color) or `var(--colorN)`, where N is a `CPAL` index. Documents should not load external resources or run scripts, so a viewer can render them as static vector art.

## Bitmap strikes: CBDT/CBLC and sbix

`CBLC` lists bitmap size records, one per strike, each with an index that maps glyph IDs to offsets in `CBDT`. `CBDT` holds the pixel data in PNG or raw formats. `sbix` holds one strike per ppem, with glyph records tagged by graphic type (`png `, `jpg `, `tiff`, or `mask`). A glyph record of the `dupe` type holds a glyph ID instead of pixels and reuses that glyph's bitmap.

A viewer selects the strike with the nearest ppem, preferring a larger strike when scaling down. When no strike covers a glyph, it draws the glyph from its outline or color layers.

## name table family and style precedence

`nameID` 1 and 2 are the legacy family and subfamily, which together cover at most four styles: Regular, Bold, Italic, and Bold Italic. `nameID` 16 and 17 are the typographic family and subfamily, used for larger families. `nameID` 21 and 22 are the WWS (weight, width, slope) family and subfamily. `nameID` 6 is the PostScript name, which uses printable ASCII without spaces.

For display, prefer WWS names, then typographic names, then legacy names. For matching a request among the four legacy styles, use the legacy names. For platform choice, prefer the Windows platform with the English US language identifier 0x0409, then Macintosh, then Unicode. Windows records decode as UTF-16 big-endian, and Macintosh records depend on their encoding identifier.

## post version 2.0 glyph names

In version 2.0, each glyph has a `uint16` name index. Indices 0 through 257 select one of the 258 standard Macintosh glyph names. Higher indices select a Pascal string from the trailing list, offset by 258. `italicAngle` is a Fixed 16.16 slant in degrees, counterclockwise positive. `underlinePosition` and `underlineThickness` are FWord values in font units. `isFixedPitch` is non-zero when every glyph shares one advance.

## Viewer checklist

- Read `fvar` axes and named instances, honor `HIDDEN_AXIS`, and apply `avar` maps with their -1, 0, and 1 anchors before evaluating IVS regions as tent functions.
- Fetch IVS deltas through `DeltaSetIndexMap` entries when present; apply `HVAR`/`VVAR` and `MVAR` so advances and metrics follow the instance, and `gvar` with IUP and phantom points for outlines.
- Use `STAT` to order axes and compose style names, skipping `ELIDABLE_AXIS_VALUE_NAME` entries and using `elidedFallbackNameID` when every value is elidable.
- Decode `CPAL` as BGRA, treat 0xFFFF as the text foreground color, and choose palettes by the light or dark background flags when present.
- Render `COLR` v0 layers in array order and v1 paint graphs with cycle detection, clip boxes, and transforms; select bitmap strikes by nearest ppem and fall back to outlines when a strike is missing.
- Choose name strings by WWS, then typographic, then legacy `nameID` precedence and platform order, and read `post` version 2.0 names from the 258-name standard set plus the Pascal strings.
