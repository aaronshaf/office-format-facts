---
id: "odf/draw-fo-style-properties-b"
title: "ODF draw and fo style properties B (ODF 1.4 Part 3 §20.150–§20.199)"
format: "ODF 1.4 Schema"
elements: ["style:graphic-properties","style:drawing-page-properties","style:paragraph-properties","style:text-properties","style:list-level-properties","style:table-properties","style:table-row-properties","style:table-column-properties","style:header-footer-properties","style:page-layout-properties","style:table-cell-properties","draw:measure","draw:connector","draw:marker","draw:stroke-dash"]
facts: ["odf.drawFoStyleProperties.hostMap","odf.drawFoStyleProperties.measureLabelAndGuides","odf.drawFoStyleProperties.opacityAndGradientOverride","odf.drawFoStyleProperties.colorTilingAndSymbolExtras","odf.drawFoStyleProperties.deprecatedOleDrawAspect","odf.drawFoStyleProperties.rasterRedChannelOffset","odf.drawFoStyleProperties.shadowRendering","odf.drawFoStyleProperties.strokeStyleAndLineCaps","odf.drawFoStyleProperties.connectorStartLineSpacing","odf.drawFoStyleProperties.textAreaAlignment","odf.drawFoStyleProperties.wrapAndClipPlacement","odf.drawFoStyleProperties.visibleAreaRectangle","odf.drawFoStyleProperties.backgroundColorAndBorders","odf.drawFoStyleProperties.paragraphBreaksAndHyphenationControls","odf.drawFoStyleProperties.textFontAttributes","odf.drawFoStyleProperties.listLevelBulletHeight","odf.drawFoStyleProperties.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF draw and fo style properties B (draw:measure-vertical-align–fo:hyphenation-remain-char-count)

**What a viewer does with it:** apply the 54 style-property attributes in ODF 1.4 Part 3 §20.150–§20.199 — measure labels, opacity and fill extras, shadows, stroke dashes and line caps, connector start spacing, text-area alignment, wrap and clip placement, visible-area crops, background and border sides, paragraph breaks and hyphenation, text font attributes, and bullet image height.

## Concepts

Of the 54 attributes, 29 belong only on `style:graphic-properties` (§17.21). Four (`draw:opacity`, `draw:opacity-name`, `draw:secondary-fill-color`, `draw:tile-repeat-offset`) are shared with `style:drawing-page-properties` (§17.25). Six background and border keys (`fo:background-color`, §20.182, and the five `fo:border*` attributes, §20.183.2–§20.183.6) appear across several containers. Ten text attributes live on `style:text-properties` (§16.29.29). Four break and hyphenation keys sit on paragraph and table containers, one is limited to `style:list-level-properties` (§17.19), and §20.183 itself is a group heading without an attribute of its own.

## Measure labels and guides

On `style:graphic-properties`, `draw:measure-vertical-align` (§20.150; `automatic`, `above`, `below`, `center`) positions measure text against its line. `draw:parallel` (§20.154, boolean) runs the text along or across the line, `draw:placing` (§20.155; `above` | `below`) selects the side of the reference edge, and `draw:show-unit` (§20.163, boolean) toggles the unit in the label. `draw:unit` (§20.180) chooses the unit from `automatic` through `mi`. `draw:start-guide` (§20.164, `length`) extends the start extension line toward its reference point.

## Opacity, fills, and tiling

`draw:opacity` (§20.152, `zeroToHundredPercent`) sets fill-area opacity and suppresses any separate transparency effect. `draw:opacity-name` (§20.153, `styleNameRef`) names an opacity gradient; when present it overrides `draw:opacity` and is applied after the other fills. Both keys are valid on drawing-page and graphic properties.

`draw:secondary-fill-color` (§20.157, `color`) is the fill for extrusions, and `draw:symbol-color` (§20.172, `color`, graphic only) colors symbols on the object. `draw:tile-repeat-offset` (§20.175) takes a percentage and an axis keyword (`horizontal` or `vertical`), and is only interpreted when `style:repeat` is `repeat`.

## Legacy and raster keys

`draw:ole-draw-aspect` (§20.151, `nonNegativeInteger`) is deprecated; `draw:draw-aspect` (§20.114, set A) replaces it. `draw:red` (§20.156, `signedZeroToHundredPercent`) is the red offset of the white-balance transform, which combines with `draw:green` (§20.136) and `draw:blue` (§20.101) from the set A raster facts.

## Shadows

`draw:shadow` (§20.158; `visible` | `hidden`) switches the shadow on. When visible, the shadow is a single-color copy (`draw:shadow-color`, §20.159) painted behind the shape at the offset given by `draw:shadow-offset-x` and `draw:shadow-offset-y` (§20.160, §20.161; `length`), with opacity from `draw:shadow-opacity` (§20.162, `zeroToHundredPercent`).

## Strokes, dashes, and line caps

`draw:stroke` (§20.167; `none` | `solid` | `dash`) selects the stroke type. `dash` uses the style referenced by `draw:stroke-dash` (§20.168, `styleNameRef`). `draw:stroke-dash-names` (§20.169, `styleNameRefs`) adds further dash layers drawn over the base stroke.

`draw:stroke-linejoin` (§20.170; `miter`, `round`, `bevel`, `middle`, `none`) sets corner joins; `middle` is deprecated. `svg:stroke-linecap` (§20.171; `butt`, `round`, `square`) caps open subpath ends, and for dashed strokes it caps each dash rather than the gaps. The dash lengths on the referenced `draw:stroke-dash` describe dashes without caps, and that dash's `draw:style` is ignored when a cap applies.

## Connector start spacing

`draw:start-line-spacing-horizontal` (§20.165) and `draw:start-line-spacing-vertical` (§20.166) are `distance` values on the start side of a connector. For standard connectors they lengthen the leaving segment; for line connectors they set its absolute length; other connector types ignore them.

## Text area alignment

`draw:textarea-horizontal-align` (§20.173; `left`, `center`, `right`, `justify`) and `draw:textarea-vertical-align` (§20.174; `top`, `middle`, `bottom`, `justify`) place the text area inside the shape. `justify` spreads the text area along its axis instead of anchoring it.

## Wrap placement and clipping

`draw:wrap-influence-on-position` (§20.181; `iterative`, `once-concurrent`, `once-successive`) controls how wrapped frames (`style:wrap`, §20.400) influence one another's placement: iterative re-solves until every layout constraint holds, while the two once-modes place them in a single pass, concurrently or in sequence. `fo:clip` (§20.186; `auto` or a `clipShape` value) clips the object; in the ODF namespace the `em` and `px` units are not permitted.

## Visible area

`draw:visible-area-left` and `draw:visible-area-top` (§20.177, §20.178; `nonNegativeLength`) and `draw:visible-area-width` and `draw:visible-area-height` (§20.179, §20.176; `positiveLength`) form one crop rectangle. They are only for automatic styles. When the full object is shown, left and top are 0 and width and height match the object size. Whether they define the crop or the producer stores it inside the object is implementation-defined.

## Background and borders

`fo:background-color` (§20.182) accepts `transparent` or a color and appears across graphic, header/footer, page layout, paragraph, section, table, row, cell, and text properties. `transparent` removes any background image; a `draw:fill` value in the same style removes both the background image and the background color.

The five `fo:border`, `fo:border-top`, `fo:border-bottom`, `fo:border-left`, and `fo:border-right` attributes (§20.183.2–§20.183.6) are strings in the XSL border shorthand. They apply to graphic, header/footer, page layout, paragraph, and table-cell properties.

## Paragraph breaks and hyphenation

`fo:break-before` and `fo:break-after` (§20.185, §20.184; `auto`, `column`, `page`, `even-page`, `odd-page`) apply to paragraphs, table columns, tables, and table rows, and do not accept `inherit` in the ODF namespace. `fo:hyphenation-keep` (§20.196; `auto` | `page`) and `fo:hyphenation-ladder-count` (§20.197; `no-limit` or a positive integer) are paragraph-only. `fo:hyphenate` (§20.195, boolean) turns hyphenation on for text, and `fo:hyphenation-push-char-count` (§20.198) and `fo:hyphenation-remain-char-count` (§20.199) are positive integers that set minimum character counts on either side of a hyphen.

## Text font attributes

On `style:text-properties`, `fo:color` (§20.187, `color`), `fo:country` (§20.188, `countryCode`), `fo:font-family` (§20.189, `string`), `fo:font-size` (§20.190, `positiveLength` or `percent`), `fo:font-style` (§20.191; `normal`, `italic`, `oblique`), `fo:font-variant` (§20.192; `normal`, `small-caps`), and `fo:font-weight` (§20.193; `normal`, `bold`, `100`–`900`) apply to Latin-script characters. Percentage font sizes are only allowed in common styles and resolve against the parent style. `style:font-name` (§20.277) is the preferred way to name a font, and `fo:country` only has an effect alongside `fo:language` (§20.202).

## Bullet image height

`fo:height` (§20.194, `positiveLength`) on `style:list-level-properties` (§17.19) sets the height of an image bullet, paired with `fo:width` (§20.229). `auto` and percentages are not accepted in the ODF namespace.

## Viewer checklist

- Route the 29 graphic-only keys from `style:graphic-properties`, and the four shared keys from either drawing-page or graphic properties.
- Resolve fill background as `draw:fill` first, then `fo:background-color`; read the five border sides separately from the `fo:border*` keys.
- Let `draw:opacity-name` override `draw:opacity`.
- Skip the shadow pass when `draw:shadow` is `hidden`.
- Apply `draw:tile-repeat-offset` only when `style:repeat` is `repeat`.
- Prefer `draw:draw-aspect` over the deprecated `draw:ole-draw-aspect`.
- Apply `draw:start-line-spacing-*` only at the start shape of a connector, with the standard, line, and other-type rules.
- Use `fo:break-*` only on paragraphs, table columns, tables, and table rows.
- Apply `fo:hyphenation-*` limits only when `fo:hyphenate` is true; the keep and ladder keys are paragraph-only.
- Apply Latin font attributes only to Latin-script runs.
- Read visible-area keys only on automatic styles; when the object does not store its own crop, use the rectangle.
