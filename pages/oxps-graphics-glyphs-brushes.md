---
id: "oxps/graphics-glyphs-brushes"
title: "OpenXPS and XPS 1.0 Canvas, Path Geometry, Brushes, Colors, Glyphs, and ODTTF Obfuscation"
format: "oxps"
elements: ["Canvas","Path","Path.Data","Path.Fill","Path.Stroke","Path.Clip","Path.OpacityMask","Path.RenderTransform","PathGeometry","PathFigure","PolyLineSegment","PolyBezierSegment","PolyQuadraticBezierSegment","ArcSegment","MatrixTransform","SolidColorBrush","ImageBrush","VisualBrush","VisualBrush.Visual","LinearGradientBrush","RadialGradientBrush","GradientStop","Glyphs","Glyphs.Fill","Glyphs.Clip","Glyphs.OpacityMask","Glyphs.RenderTransform"]
facts: ["oxps.gfx.visualPrimitivesAndPaintersOrder","oxps.gfx.transformsClipAndOpacityCompositing","oxps.gfx.pathGeometryAndMiniLanguage","oxps.gfx.pathStrokeAttributes","oxps.gfx.brushHierarchy","oxps.gfx.tilingBrushViewboxViewportAndTileMode","oxps.gfx.gradientStopsSpreadAndInterpolation","oxps.gfx.colorSyntaxesAndContextColor","oxps.gfx.glyphsCoreAttributesAndSimulations","oxps.gfx.glyphsIndicesGrammarAndMetrics","oxps.gfx.odttfFontObfuscation","oxps.gfx.hyperlinksAndNavigateUri","oxps.gfx.glyphsCaretStops","oxps.gfx.xps10VsOpenXpsBreakingDeltas","oxps.gfx.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenXPS and XPS 1.0 Canvas, Path Geometry, Brushes, Colors, Glyphs, and ODTTF Obfuscation

**What a viewer does with it:** composite `Canvas`, `Path`, and `Glyphs` strictly in XML painter's order with row-vector affine matrices, parse abbreviated `F0`/`F1` geometry and `StrokeThickness`-scaled dashes, de-obfuscate `.odttf`/`.odttc` streams via 32-byte reversed-GUID XOR, and position `Glyphs.Indices` runs in `1/100`-em units while bridging XPS 1.0 vs OpenXPS deltas.

## Visual Primitives, Affine Transforms, Clipping, and Opacity Masks

`FixedPage`, `Canvas`, and `VisualBrush.Visual` render exclusively through `<Canvas>` (grouping), `<Path>` (vector outlines and raster fills), and `<Glyphs>` (uniformly formatted text runs), drawn back-to-front in XML document order. Properties may be given via XML attributes, `{StaticResource key}` references, or dot-named child property elements (never both on the same property), with all child property elements preceding visual children. Setting `RenderOptions.EdgeMode="Aliased"` on a `<Canvas>` disables anti-aliasing across its whole subtree, nested brushes, and referenced dictionary visuals.

- **Affine transforms**: `RenderTransform` (on `Canvas`, `Path`, `Glyphs`) and `Transform` (on `PathGeometry` and non-solid brushes) specify six row-vector numbers `m11,m12,m21,m22,offsetX,offsetY` (inline or via `<MatrixTransform Matrix="..."/>`), mapping `(x, y)` to `(x*m11 + y*m21 + offsetX, x*m12 + y*m22 + offsetY)`. Transforms concatenate outermost-to-innermost; any singular non-invertible effective matrix suppresses rendering of that element and its descendants (or produces empty geometry).
- **`Clip`, `Opacity`, and `OpacityMask`**: `Clip` intersects drawing with a `PathGeometry` or mini-language path (`EvenOdd` default fill rule). `Opacity` (`0.0..1.0`, default `1.0`) multiplies uniformly down ancestors. `OpacityMask` modulates element alpha using the mask brush's alpha channel only, ignoring mask RGB channels and treating uncovered mask pixels as `0.0`.

## Path Geometry Mini-Language and Stroke Rendering

`<Path>` geometries appear either in verbose `<Path.Data>/<PathGeometry>` (`FillRule="EvenOdd|NonZero"`, `<PathFigure StartPoint="..." IsClosed="false|true" IsFilled="true|false">` with `PolyLineSegment`, `PolyBezierSegment`, `PolyQuadraticBezierSegment`, and `ArcSegment`) or in abbreviated syntax:

- **Fill rule**: optional leading `F0` (`EvenOdd`, default) or `F1` (`NonZero`) allowed only as the first command in `Path/@Data` or `@Clip` (forbidden in `PathGeometry/@Figures`).
- **Commands**: `M`/`m x,y` (move; starts figure), `L`/`l x,y` (line), `H`/`h x` (horizontal), `V`/`v y` (vertical), `C`/`c x1,y1 x2,y2 x3,y3` (cubic Bézier), `Q`/`q x1,y1 x2,y2` (quadratic Bézier), `S`/`s x2,y2 x3,y3` (smooth cubic reflecting the prior cubic's second control point, or current endpoint otherwise), `A`/`a xr,yr rx fArc fSweep x,y` (`fArc` `1` for `>= 180 deg`, `fSweep` `1` CW / `0` CCW), and `Z`/`z` (close). Uppercase denotes absolute coordinates; lowercase denotes relative offsets (from `(0,0)` on initial `m`), and consecutive same-type command letters may be omitted. Filled paths and clips implicitly close open figures.

A `<Path>` without `Fill` or `Stroke` draws nothing. `StrokeThickness` (`>= 0`, default `1.0` in local coordinates; `0` renders no stroke) centers evenly across the path outline. `StrokeDashArray` requires an even count of non-negative multiples of `StrokeThickness` shifted by `StrokeDashOffset` (default `0.0`). `StrokeDashCap`, `StrokeStartLineCap`, and `StrokeEndLineCap` accept `Flat` (default), `Square`, `Round`, or `Triangle`; `StrokeLineJoin` accepts `Miter` (default), `Bevel`, or `Round` with `StrokeMiterLimit` (`>= 1.0`, default `10.0`); `SnapsToDevicePixels` optionally hints device-pixel snapping.

## Brush Hierarchy, Tiling `Viewbox`/`Viewport`, Gradients, and Color Grammars

Five brush types fill `<Path.Fill>`, `<Path.Stroke>`, `<Glyphs.Fill>`, and `*.OpacityMask`:

1. **`SolidColorBrush`**: `@Color` and `@Opacity` (`1.0` default; no `@Transform`; shorthand inline string on `@Fill`/`@Stroke`).
2. **`ImageBrush`**: `@ImageSource` referencing an internal PNG, JPEG, TIFF, or JPEG XR asset (plus optional ICC profile URI).
3. **`VisualBrush`**: inline `<VisualBrush.Visual>` or `@Visual="{StaticResource ...}"` containing one `Canvas`, `Path`, or `Glyphs` tile (hyperlinks and structure links inside are inert; recommended minimum nesting depth 15).
4. **`LinearGradientBrush`**: required `@StartPoint` (`Offset=0.0`) and `@EndPoint` (`Offset=1.0`).
5. **`RadialGradientBrush`**: required `@Center`, `@GradientOrigin` (`Offset=0.0`), `@RadiusX`, and `@RadiusY` (`>= 0`; ellipse perimeter = `Offset=1.0`).

- **Tiling (`ImageBrush` & `VisualBrush`)**: transparent backdrop; require `Viewbox`, `Viewport` (`w, h >= 0`), `ViewboxUnits="Absolute"`, and `ViewportUnits="Absolute"`. For images, `Viewbox` is in `1/96`-inch units mapped to pixels via `imageDpi * viewbox / 96` (defaulting to `96` DPI) and may exceed image dimensions as transparent margin. `TileMode` selects `None` (default, single tile), `Tile`, `FlipX`, `FlipY`, or `FlipXY`.
- **Gradients**: both require `MappingMode="Absolute"`. `SpreadMethod` selects `Pad` (default), `Reflect`, or `Repeat`; `ColorInterpolationMode` selects `SRgbLinearInterpolation` (default) or `ScRgbLinearInterpolation`, while alpha always interpolates linearly.
- **Colors**: `#RRGGBB` (`FF` alpha) or `#AARRGGBB`; `sc#R,G,B` (`1.0` alpha) or `sc#A,R,G,B` (no exponent notation, clamped alpha, wide-gamut RGB allowed); or `ContextColor <ProfileURI> <AlphaFloat>, <Chan0Float>, ...` binding an ICC profile (`Required Resource` on `FixedPage`) for `GRAY` (1), RGB (3), CMYK (4), `2CLR`..`8CLR` (2..8), or spot colors (`GRAY` tint LUT or `namedColor2Tag` 1..8 tints), clamping `[0.0, 1.0]` before scaling to `0..255` or `0..65535` ICC tables.

## `Glyphs`, `Indices` Grammar, `CaretStops`, and ODTTF Font De-Obfuscation

`<Glyphs>` requires `OriginX`, `OriginY`, `FontUri` (internal OpenType part; `.ttc`/`.odttc` face selected via `#index`, defaulting to `#0`), and `FontRenderingEmSize >= 0`. Font `cmap` lookup prioritizes `(3,10)` UCS-4 > `(3,1)` BMP > `(3,5)/(3,4)/(3,3)/(3,2)` legacy CJK > `(3,0)` Symbol (`0x20..0xFF` PUA fallback) > `(0,*)` Unicode > `(1,0)` MacRoman, rendering `.notdef` on misses. Leading `{` in `UnicodeString` escapes as `{}` (stripped before indexing), and consumers must **never** normalize `UnicodeString`. `BidiLevel` (`0..61`, default `0`) is LTR when even and RTL when odd; `IsSideways="true"` rotates glyphs `90 deg` CCW around top-center (`hmtx.advanceWidth / 2`) and prohibits odd `BidiLevel`. `StyleSimulations` supports `None`, `BoldSimulation` (`+1%` em stroke widening per side, `+2%` em box & advance growth), `ItalicSimulation` (`20 deg` top-right skew upright or downward sideways, unchanged advance), and `BoldItalicSimulation`. `DeviceFontName` requires 1:1 BMP mapping with no clusters and explicit advances.

- **`Glyphs/@Indices`**: semicolon-separated entries `[(ClusterCodeUnitCount[:ClusterGlyphCount])][GlyphIndex][,[AdvanceWidth][,[uOffset][,[vOffset]]]]`. Cluster counts default to `1` (`0:n`/`n:0` invalid), summing at most to `UnicodeString` UTF-16 length. `AdvanceWidth >= 0`, `uOffset`, and `vOffset` are measured in **`1/100` of `FontRenderingEmSize`**: `+uOffset` advances along run direction (`+X` LTR, `-X` RTL), whereas **`+vOffset` shifts upward (`-Y`)**, opposite the Y-down page coordinate space regardless of `IsSideways`.
- **`Glyphs/@CaretStops`**: hex string packing `N + 1` caret-boundary flags (`4` bits per hex char, MSB-first; unused low bits `0`), defaulting omitted or short tails to valid caret stops (`1`).
- **ODTTF obfuscation (`ECMA-388 §9.1.7.3`)**: parts with MIME `application/vnd.ms-package.obfuscated-opentype` (`.odttf` / `.odttc`) encode a hyphenated 16-byte GUID in the final path segment (`B03B02B01B00-B11B10-B21B20-B30B31-B32B33B34B35B36B37[.ext]`). Strip extension and hyphens, decode the 32 hex chars left-to-right into bytes `S[0..15]`, reverse them (`S[15..0]`), and XOR that reversed 16-byte key **twice** across the **first 32 bytes** of the font payload (never Win32 byte-swapped). `OS/2.fsType` bit `1` (`0x0002`) bars embedding, bit `2` (`0x0004`) requires obfuscation + `Restricted Font` relationship, and bits `3`/`8`/`9` require obfuscation without permanent installation.

## Hyperlinks, XPS 1.0 Breaking Deltas, and Viewer Checklist

- **Hyperlinks**: `FixedPage.NavigateUri` attaches links to `Canvas` (inherited by children unless overridden), `Path`, and `Glyphs` (topmost wins overlaps; `VisualBrush` internals inert). Relative URIs resolve from `FixedPage` to `../FixedDoc.fdoc#Anchor` (indexed in `PageContent.LinkTargets`, falling back to page top if missing on page) or `../../../FixedDocSeq.fdseq#<1-based-page>`.
- **XPS 1.0 vs OpenXPS breaking deltas**: (1) `ECMA-388` mandates relative URIs on `DocumentReference/@Source`, `PageContent/@Source`, `Glyphs/@FontUri`, and `ImageBrush/@ImageSource`, whereas `MS-XPS-1.0` producers emit package-rooted `/...` paths; (2) `MS-XPS-1.0` required `>= 3` padded channels in named-color `ContextColor` strings, whereas `ECMA-388 §15.2.6` matches exact `1..8` profile tints; (3) `ECMA-388` dropped the Windows Color System `MS00` private ICC tag; (4) `ECMA-388` replaced `.wdp` HD Photo with ITU-T T.832 `.jxr` JPEG XR and added optional X3D `Brush3D` (`model/x3d+xml`, `model/x3d+binary` under `/oxps-3d/v1.0`).

### Viewer checklist

- Render `Canvas`, `Path`, and `Glyphs` in XML order with concatenated row-vector transforms (culling singular matrices), `EvenOdd` default clipping, multiplicative `Opacity`, and alpha-only `OpacityMask`.
- Support verbose `PathGeometry` and abbreviated `F0`/`F1` `M/L/H/V/C/Q/S/A/Z` paths, even-length `StrokeThickness`-scaled dash arrays, caps/joins, and `RenderOptions.EdgeMode="Aliased"`.
- Implement all five brushes (`Absolute` `Viewbox`/`Viewport` DPI mapping, `None`/`Tile`/`Flip*`, inert `VisualBrush`, `Pad`/`Reflect`/`Repeat`, linear alpha interpolation) plus `#RRGGBB`, `sc#`, and ICC `ContextColor`.
- De-obfuscate `.odttf`/`.odttc` per `ECMA-388 §9.1.7.3` (16-byte reversed-hex GUID XORed twice over the first 32 bytes without Win32 byte-swapping).
- Interpret `Glyphs.Indices` in `1/100`-em units (`+vOffset` upward, odd `BidiLevel` leftward, un-normalized `UnicodeString`), MSB-first `CaretStops`, and both XPS 1.0 rooted URIs / padded spot tints and OpenXPS rules.
