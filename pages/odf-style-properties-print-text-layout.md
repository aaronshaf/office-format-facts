---
id: "odf/style-properties-print-text-layout"
title: "ODF style properties: print, text decoration, wrapping, writing mode, and SVG geometry (ODF 1.4 Part 3 §20.331–§20.412)"
format: "ODF 1.4 Schema"
elements: ["style:text-properties","style:graphic-properties","style:page-layout-properties","style:paragraph-properties","style:table-properties","style:table-column-properties","style:table-row-properties","style:table-cell-properties","style:ruby-properties","style:section-properties","style:header-footer-properties","style:drawing-page-properties","style:list-level-properties","style:chart-properties"]
facts: ["odf.stylePrintTextLayoutProperties.hostMap","odf.stylePrintTextLayoutProperties.printScalingAndPageLayoutOptions","odf.stylePrintTextLayoutProperties.protectionRepeatAndRelativeSize","odf.stylePrintTextLayoutProperties.paragraphTypographyAndRegisterGrid","odf.stylePrintTextLayoutProperties.languageTagsAndScriptClassification","odf.stylePrintTextLayoutProperties.rubyAndRotation","odf.stylePrintTextLayoutProperties.textLineThrough","odf.stylePrintTextLayoutProperties.textOverline","odf.stylePrintTextLayoutProperties.textUnderline","odf.stylePrintTextLayoutProperties.textEmphasisCombinePositionAndScale","odf.stylePrintTextLayoutProperties.verticalPositionAndWrap","odf.stylePrintTextLayoutProperties.writingModeAndDirection","odf.stylePrintTextLayoutProperties.svgGraphicAndTableDimensions","odf.stylePrintTextLayoutProperties.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF style properties: print, text decoration, wrapping, writing mode, and SVG geometry (style:print-content–svg:y)

**What a viewer does with it:** apply the 82 style-property attributes in ODF 1.4 Part 3 §20.331–§20.412 — print content and page scaling, frame and section protection, relative dimensions and image repeat, paragraph punctuation and register grids, RFC 5646 language tags and script types, ruby and rotation, line-through/overline/underline decorations, emphasis and text-combine, vertical positioning and contour wrapping, writing-mode inheritance, and SVG/table geometry.

## Concepts

Sixty-eight attributes belong to a single host element: 34 on `style:text-properties`, ten on `style:graphic-properties`, eight on `style:page-layout-properties`, six on `style:paragraph-properties`, three on `style:table-cell-properties`, two each on `style:table-column-properties`, `style:table-row-properties`, and `style:ruby-properties`, and one (`style:width`) on `style:table-properties`. The remaining 14 attributes span multiple host elements across `style:graphic-properties`, `style:table-cell-properties`, `style:table-properties`, `style:paragraph-properties`, `style:page-layout-properties`, `style:section-properties`, `style:header-footer-properties`, `style:drawing-page-properties`, `style:list-level-properties`, and `style:chart-properties`.

## Print, scaling, and page-layout options

`style:print-content` (§20.331, `boolean`) toggles printing for frame or table-cell content. On `style:page-layout-properties`, `style:print-page-order` (§20.332) chooses `ltr` (across columns first) or `ttb` (down rows first) for multi-page spreadsheets, `style:print-orientation` (§20.333) selects `portrait` or `landscape`, and `style:table-centering` (§20.363) centers spreadsheet tables (`horizontal`, `vertical`, `both`, or `none`, defaulting to corner alignment based on writing direction). Four scaling keys control print fitting: `style:scale-to` (§20.352, `percent`, where 100% leaves output unscaled), `style:scale-to-pages` (§20.353, `positiveInteger`), `style:scale-to-X` (§20.354, `positiveInteger`), and `style:scale-to-Y` (§20.355, `positiveInteger`). Omitting all four leaves the document unscaled.

## Protection, repeat, and relative sizing

`style:protect` (§20.334) changes type by host: on `style:graphic-properties` it takes `none` or a non-empty whitespace-separated list from `content`, `position`, and `size`; on `style:section-properties` it is a `boolean` (defaulting to `true` on linked sections or indexes, where manual edits after unprotecting are overwritten on update).

`style:rel-column-width` (§20.338, `relativeLength`) distributes available table width in proportion to asterisk-suffixed weights. `style:rel-height` (§20.339) on `style:graphic-properties` and `style:rel-width` (§20.340) on `style:graphic-properties` accept `percent`, `scale` (aspect-preserving), or `scale-min` (aspect-preserving minimum), resolving percentages against the enclosing table box, text box, or page/window depending on anchor, with `svg:height`, `fo:min-height`, and `svg:width` recommended as fallbacks. On `style:table-properties`, `style:rel-width` takes `percent` of the containing area.

`style:repeat` (§20.341) on drawing-page or graphic properties sets background image tiling (`no-repeat`, `repeat`, `stretch`, or isotropic `scale` honoring `draw:fill-image-ref-point`). On `style:table-cell-properties`, `style:repeat-content` (§20.342, `boolean`) tiles single-line text across remaining space in the cell's writing direction (inactive when line breaks are present). `style:shrink-to-fit` (§20.360, `boolean`) reduces font size on cells or drawing objects only when content overflows.

## Paragraph typography and register grid

On `style:paragraph-properties`, `style:punctuation-wrap` (§20.335) sets `simple` or `hanging` end-of-line margin punctuation, `style:register-true` (§20.336, `boolean`) aligns baselines across duplex pages and columns against the line distance of the paragraph style referenced by `style:register-truth-ref-style-name` (§20.337, `styleNameRef`) on `style:page-layout-properties`. `style:snap-to-layout-grid` (§20.361, `boolean`) enables snapping to the page grid, `style:tab-stop-distance` (§20.362, `nonNegativeLength`) repeats implicit tab stops only when placed on a default style, and `style:text-autospace` (§20.365) uses `none` or `ideograph-alpha` to insert spacing between Asian, Western, and complex script runs.

## Language tags and script classification

`style:rfc-language-tag` (§20.343), `style:rfc-language-tag-asian` (§20.344), and `style:rfc-language-tag-complex` (§20.345) store RFC 5646 `language` tags on `style:text-properties` for non-Asian/non-complex, Asian, and complex characters respectively, permitted only when the regular language, script, and country triplets cannot express the tag. `style:script-asian` (§20.356) and `style:script-complex` (§20.357) hold `scriptCode` values used only when required by RFC 5646 §2.2.3 and may be ignored without the matching `style:language-*` attribute. `style:script-type` (§20.358) accepts `latin`, `asian`, `complex`, or `ignore` (default styles only, applying all script-dependent family attributes uniformly), complementing the Unicode range mapping in Table 23.

## Ruby and rotation

On `style:ruby-properties`, `style:ruby-align` (§20.349) chooses `left`, `center`, `right`, `distribute-letter`, or `distribute-space`, and `style:ruby-position` (§20.350) sets `above` or `below`. On `style:table-cell-properties`, `style:rotation-align` (§20.346) takes `none`, `bottom`, `center`, or `top` per Table 22 (slanted borders follow rotated text and allow overflow for non-`none` values). `style:rotation-angle` (§20.347, `angle`) rotates table-cell contents as well as chart tick labels (`chart:axis`, excluding axis titles), data labels, and chart titles.

## Line-through, overline, and underline

Three parallel groups on `style:text-properties` configure line-through (§20.371–§20.377), overline (§20.379–§20.383), and underline (§20.388–§20.392). Each group has five attributes: a color choice (font color or explicit color), a mode (continuous or skipping spaces), a style (none, solid, dotted, dash, long-dash, dot-dash, dot-dot-dash, wave), a type (single or double; a deprecated none is also allowed) and a width. Width accepts the keywords auto, normal, bold, thin, medium and thick, or an integer multiple, a percentage or a length; bold is heavier than auto, and thin, medium, thick increase in that order. Line-through adds `style:text-line-through-text` (§20.374, `string`, active only when line-through style is not `none`, substituting text glyphs for the line) and `style:text-line-through-text-style` (§20.375, `styleNameRef`, styling only those replacement characters with automatic-to-common reference rules).

## Emphasis, text-combine, position, and scale

On `style:text-properties`, `style:text-blinking` (§20.366, `boolean`) toggles blinking, `style:text-outline` (§20.378, `boolean`) draws glyph outlines, and `style:use-window-font-color` (§20.395, `boolean`) overrides `fo:color` with window foreground on light backgrounds or white on dark backgrounds. `style:text-combine` (§20.367) chooses `none`, `letters` (Kumimoji, packing up to five characters into two lines inside one cell), or `lines` (Warichu, splitting runs across two lines, framed by `style:text-combine-start-char` §20.368 and `style:text-combine-end-char` §20.369). `style:text-emphasize` (§20.370) applies Asian emphasis marks (`none`, `accent`, `dot`, `circle`, `disc` plus `above` or `below`). `style:text-position` (§20.384) pairs `super`, `sub`, or a vertical shift `percent` with an optional relative font-height `percent`. `style:text-rotation-angle` (§20.385, `angle`) rotates selected characters as a block, `style:text-rotation-scale` (§20.386) selects `fixed` or `line-height` scaling, and `style:text-scale` (§20.387, `percent`) scales glyph width horizontally.

## Vertical positioning and wrapping

`style:vertical-align` (§20.396) accepts `top`, `middle`, `bottom`, `auto`, or `baseline` (default) on `style:paragraph-properties` (rotating 0°/90° text to baseline and 270° text to line center under `auto`), and `top`, `middle`, `bottom`, or `automatic` on `style:table-cell-properties`. `style:vertical-pos` (§20.397: `top`, `middle`, `bottom`, `from-top`, `below`) and `style:vertical-rel` (§20.398, a dozen reference keywords spanning page, frame, paragraph, character, line, baseline and text areas, plus their content-box and top/bottom variants) position graphic frames and list-level bullets; `svg:y` applies in text documents only with `from-top`, and Table 24 restricts pairings with `text:anchor-type`.

On `style:graphic-properties`, `style:wrap` (§20.400) selects `none`, `left`, `right`, `parallel`, `dynamic`, `run-through`, or `biggest`. `style:run-through` (§20.351: `foreground` default or `background`) depends on `style:wrap` equal to `run-through`; `style:wrap-dynamic-threshold` (§20.403, `nonNegativeLength`) applies only when `style:wrap` is `dynamic`; `style:wrap-contour` (§20.401, `boolean`) switches between bounding-box and contour wrapping; and `style:wrap-contour-mode` (§20.402: `full` or `outside`) requires non-empty `style:wrap` and `style:wrap-contour`.

## Writing mode

`style:writing-mode` (§20.404) applies across graphic, page-layout, paragraph, section, table-cell, and table properties with seven values: the horizontal left-to-right and right-to-left block flows (`lr-tb` and `rl-tb`, short forms `lr`/`rl`), the vertical flows (`tb-rl`, short form `tb`, and `tb-lr`), the two sideways variants, and `page` (inherit). Images and shapes never rotate under writing mode; `page` inherits from the nearest enclosing non-`page` layout or anchor container and is forbidden on `style:page-layout-properties` (whose writing mode drives column flow and book progression without moving top headers or bottom footers). When present on both graphic and paragraph properties of one graphic style, values must match. `style:writing-mode-automatic` (§20.405, `boolean`) on paragraphs lets consumers recompute writing mode from edited content.

## SVG geometry, shadows, and table sizing

`style:shadow` (§20.359: `none` or XSL §7.16.5 `string` without `inherit`) casts box shadows on six container hosts without affecting text content. `style:width` (§20.399, `positiveLength`) gives every table a fixed width, `style:row-height` (§20.348, `positiveLength`) sets fixed row height, `style:use-optimal-column-width` (§20.393, `boolean`) and `style:use-optimal-row-height` (§20.394, `boolean`) request automatic resizing on content edits, and `style:text-align-source` (§20.364) chooses `fix` (`fo:text-align`) or `value-type` alignment on cells.

SVG-prefixed style attributes cover `svg:fill-rule` (§20.406: `nonzero` or `evenodd`, disallowing `inherit`) on drawing-page and graphic properties; `svg:height` (§20.407, `length`) on graphic and header-footer properties; `svg:stroke-color` (§20.408, `color`), `svg:stroke-opacity` (§20.409, `[0, 1]` double or `zeroToHundredPercent`), `svg:stroke-width` (§20.410, `length`), and `svg:x` (§20.411, `coordinate`) on graphic properties; and `svg:y` (§20.412, `coordinate`) on graphic and list-level properties.

## Viewer checklist

- Dispatch all 82 attributes in §20.331–§20.412 strictly by their host elements.
- Skip printing frames or cells when `style:print-content` is false, and honor page orientation, `ltr`/`ttb` order, print scaling, and spreadsheet table centering.
- Enforce `style:protect` as `none` or a token list on graphic properties and as a boolean on section properties.
- Resolve `style:rel-width` and `style:rel-height` percentages against the anchor container and compute `style:rel-column-width` proportionally.
- Evaluate `style:tab-stop-distance` only in default styles and resolve `style:register-true` baselines via `style:register-truth-ref-style-name`.
- Restrict `style:rfc-language-tag*` to tags unrepresentable by language/script/country attributes and allow `style:script-type="ignore"` only in default styles.
- Apply `style:text-line-through-text` and `*-type` decoration attributes only when the corresponding `*-style` is not `none`.
- Pair `style:text-combine="lines"` with start/end delimiters, scope `style:text-emphasize` to Asian characters, and honor `style:use-window-font-color`.
- Check Table 24 `style:vertical-rel` vs `text:anchor-type` compatibility and apply `svg:y` for text frames only when `style:vertical-pos` is `from-top`.
- Gate `style:wrap-contour-mode`, `style:wrap-dynamic-threshold`, and `style:run-through` on their required `style:wrap` and `style:wrap-contour` settings.
- Resolve `style:writing-mode="page"` up the layout chain, reject `page` on `style:page-layout-properties`, and keep graphic/paragraph pairs consistent.
- Apply SVG fill rules (no `inherit`), stroke styling, default frame or header/footer sizes, cell `style:text-align-source`, table `style:width`, and box `style:shadow` per host.
