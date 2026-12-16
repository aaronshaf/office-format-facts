---
id: "dml/2010-2022-drawing-theme-extensions"
title: "2010–2022 drawing, theme, chart, sheet, and embed extensions (MS-ODRAWXML §2.4–§2.43)"
format: "ooxml"
elements: ["themeFamily","contentPart","pivotOptions","pivotSource","invertSolidFillFmt","style","backgroundPr","signatureLine","objectPr","pic14:style","colId","rowId","creationId","predDERef","cxnDERefs","picAttrSrcUrl","decorative","hlinkClr","classification","oembed","scriptLink","liveFeedProps","imageFormula"]
facts: ["dml.coreExt.namespaces","dml.coreExt.thm15ThemeFamily","dml.coreExt.cdr14ContentPart","dml.coreExt.c14PivotOptions","dml.coreExt.c14PivotSourceExtension","dml.coreExt.c14InvertSolidFillFmt","dml.coreExt.c14ExtendedChartStyle","dml.coreExt.a15ExtensionHosts","dml.coreExt.a15BackgroundPr","dml.coreExt.a15SignatureLine","dml.coreExt.pic14PictureExtensions","dml.coreExt.xdr14ContentPart","dml.coreExt.a16StableDrawingIds","dml.coreExt.a1611PicAttrSrcUrl","dml.coreExt.adecDecorative","dml.coreExt.ahypHyperlinkColor","dml.coreExt.aclshClassification","dml.coreExt.modernCanvasEmbeds","dml.coreExt.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# 2010–2022 drawing and theme extensions

**What a viewer does with it:** register fifteen DrawingML-related extension namespaces; read theme and variant metadata; embed foreign parts in charts and sheets; honor legacy chart pivot and style bridges; surface signature, decorative, and classification flags; keep stable drawing ids; and optionally host modern embeds, scripts, camera feeds, and formula pictures.

## Namespaces

`dml.coreExt.namespaces` registers fifteen namespaces (prefixes `thm15`, `cdr14`, `c14`, `a15`, `pic14`, `xdr14`, `a16`, `a1611`, `adec`, `ahyp`, `aclsh`, `aoe`, `asl`, `alf`, `aif`) under `schemas.microsoft.com`. Paths span theme metadata, chart and sheet drawing, 2012 drawing main extensions, stable ids, accessibility, classification, Word oEmbed, script links, live feeds, and image formulas.

## Theme metadata (thm15)

`dml.coreExt.thm15ThemeFamily`: `themeFamily` records the applied theme `name`, theme `id` GUID, and variant `vid` GUID, with optional `extLst`. Use `vid` when resolving variant-aware colors.

## Chart drawing and legacy chart bridge (cdr14, c14)

`dml.coreExt.cdr14ContentPart`: chart `contentPart` references foreign XML via required `r:id`, with optional non-visual block, chart-specific `nvPr` (`macro`, `fPublished`), `xfrm`, and `bwMode`.

`dml.coreExt.c14PivotOptions`: `pivotOptions` in the 2007/8/2 chart namespace exposes optional `dropZone*` toggles and `dropZonesVisible`. Children are valid only when `chartSpace` already has a core `pivotSource`.

`dml.coreExt.c14PivotSourceExtension`: the same namespace adds `pivotSource` on `chartSpace` for non-worksheet pivot tables feeding pivot charts.

`dml.coreExt.c14InvertSolidFillFmt`: series-level `invertSolidFillFmt` supplies a solid fill for negative points on bar and bubble charts, but must be skipped when `invertIfNegative` or non-solid fills already apply.

`dml.coreExt.c14ExtendedChartStyle`: AlternateContent `c14:style` numbers run from 101–148 and should map to core `style` val minus 100, with palette tweaks documented for this namespace.

## 2012 drawing main extensions (a15)

`dml.coreExt.a15ExtensionHosts`: `backgroundPr` extends shape `cNvPr`, `nonVisualGroupProps` extends `cNvGrpSpPr`, `objectPr` extends `cNvPicPr`, and `signatureLine` stands alone for signing surfaces.

`dml.coreExt.a15BackgroundPr`: `CT_BackgroundPr` carries `bwMode`, `bwPure`, `bwNormal`, and `targetScreenSize` for document background rendering hints.

`dml.coreExt.a15SignatureLine`: signature line pictures expose `isSignatureLine`, `id`, `provId`, comment and date booleans, suggested signer strings, instructions, and provider URL metadata.

## Picture and sheet drawing (pic14, xdr14)

`dml.coreExt.pic14PictureExtensions`: `pic14:style` attaches core shape style to pictures; `pic14:extLst` carries forward-compatible extensions (declare the prefix ignorable).

`dml.coreExt.xdr14ContentPart`: sheet `contentPart` under group shapes mirrors SpreadsheetML foreign parts with `r:id`, optional non-visual and macro properties, `xfrm`, and `bwMode`.

## Stable ids and attribution (a16, a1611)

`dml.coreExt.a16StableDrawingIds`: `creationId` stores a GUID per element; `colId` and `rowId` identify table axes; `predDERef` names the previous sibling; `cxnDERefs` lists connector endpoint creation ids.

`dml.coreExt.a1611PicAttrSrcUrl`: `picAttrSrcUrl` requires `r:id` to a part holding the picture source page for attribution.

## Accessibility and classification (adec, ahyp, aclsh)

`dml.coreExt.adecDecorative`: `decorative/@val` marks objects as non-essential for accessibility narratives.

`dml.coreExt.ahypHyperlinkColor`: `hlinkClr/@val` chooses theme hyperlink color (`hlink`) versus body text color (`tx`).

`dml.coreExt.aclshClassification`: `classification/@classificationOutcomeType` is `none`, `hdr`, `ftr`, or `watermark` for shapes added during automated classification.

## Modern embeds (aoe, asl, alf, aif)

`dml.coreExt.modernCanvasEmbeds`: Word `oembed` requires `oEmbedUrl` and `mediaType` strings; `scriptLink` stores an Office Script URI in `val`; `liveFeedProps` optionally sets camera background presets; `imageFormula` carries a worksheet formula whose result populates a picture.

## Viewer checklist

`dml.coreExt.viewerChecklist` (inferred):

1. Register all fifteen namespaces and dispatch by prefix.
2. Read `themeFamily` `name`, `id`, and `vid` together.
3. Show pivot drop zones only when `pivotSource` and `c14` pivot flags allow them.
4. Map `c14` chart styles with the +100 offset against core `style`.
5. Treat `signatureLine` pictures, decorative flags, and classification overlays per their booleans and enumerations.
6. Preserve `a16` creation and ordering ids; resolve `picAttrSrcUrl` through `r:id`.
7. Enable oEmbed, script, live feed, and image-formula features only in hosts that implement those subsystems.