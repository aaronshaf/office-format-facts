---
id: "odf/fo-style-properties-a"
title: "ODF fo style properties A (ODF 1.4 Part 3 §20.200–§20.230)"
format: "ODF 1.4 Schema"
elements: ["style:paragraph-properties","style:text-properties","style:graphic-properties","style:header-footer-properties","style:page-layout-properties","style:table-properties","style:table-row-properties","style:table-cell-properties","style:section-properties","style:list-level-properties","style:list-level-label-alignment"]
facts: ["odf.foStyleProperties.hostMap","odf.foStyleProperties.keepTogetherAndKeepWithNext","odf.foStyleProperties.latinLanguageAndScript","odf.foStyleProperties.letterSpacingShadowAndTransform","odf.foStyleProperties.lineHeight","odf.foStyleProperties.margins","odf.foStyleProperties.graphicFrameSizeLimits","odf.foStyleProperties.orphansAndWidows","odf.foStyleProperties.pageWidthAndHeight","odf.foStyleProperties.padding","odf.foStyleProperties.textAlignLastAndIndent","odf.foStyleProperties.listLevelBulletWidth","odf.foStyleProperties.wrapOption","odf.foStyleProperties.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF fo style properties A (fo:keep-together–fo:wrap-option)

**What a viewer does with it:** apply the 31 FO style-property attributes in ODF 1.4 Part 3 §20.200–§20.230 — keep constraints, Latin language and script, letter spacing and text shadow/case, line height, margins, graphic frame size defaults, orphans and widows, page size, padding, paragraph and list-label alignment, first-line indent, bullet image width, and in-frame wrap.

## Concepts

Of the 31 attributes, five are paragraph-only (`fo:line-height`, `fo:orphans`, `fo:text-align-last`, `fo:text-indent`, `fo:widows`) and five live only on `style:text-properties` (`fo:language`, `fo:letter-spacing`, `fo:script`, `fo:text-shadow`, `fo:text-transform`). Keep constraints split across paragraph/row and paragraph/table hosts. The five margin keys are shared by graphic, header/footer, page-layout, paragraph, and table properties, with left and right also valid on sections. Four graphic size keys seed new frames (`fo:min-height` also floors a header or footer). Page width and height sit on page layout. Five padding keys apply to graphic, header/footer, page-layout, paragraph, and table-cell properties. `fo:text-align` is shared with list levels, `fo:width` is list-level-only, and `fo:wrap-option` is shared by graphics and table cells.

## Keep together and keep with next

`fo:keep-together` (§20.200; `auto` | `always`) applies to `style:paragraph-properties` and `style:table-row-properties`. `fo:keep-with-next` (§20.201; `auto` | `always`) applies to paragraph and table properties. Both follow the matching XSL keep properties, except that integer keep strengths are not accepted in the ODF XSL-compatible namespace.

## Latin language and script

On `style:text-properties`, `fo:language` (§20.202, `languageCode`) and `fo:script` (§20.222, `scriptCode`) apply only to Latin-script characters (§20.358). `fo:language` may be ignored unless `fo:country` (§20.188) is present; `fo:script` may be ignored unless `fo:language` is present, and should be used only when language-tag script-subtag rules require it. Neither key accepts `inherit` or `none`.

## Letter spacing, shadow, and case

`fo:letter-spacing` (§20.203) is `normal` or a `length`; `inherit` and `space` are rejected. `fo:text-shadow` (§20.226) is `none` or an XSL shadow `string` without `inherit`. `fo:text-transform` (§20.227; `none`, `lowercase`, `uppercase`, `capitalize`) must not be combined with a non-`normal` `fo:font-variant` (§20.192): that pairing is undefined, and consumers treat the two keys as mutually exclusive.

## Line height

`fo:line-height` (§20.204) on `style:paragraph-properties` is `normal`, a `percent`, or a `nonNegativeLength`. `inherit`, `number`, and `space` are rejected. `normal` runs the consumer's default formula (typically in the 100%–120% range, optionally using font metrics) and disables `style:line-height-at-least` (§20.317) and `style:line-spacing` (§20.318). A percentage is a minimum based on the largest descendant font size, and the line grows if content such as an image would overflow; baseline placement is implementation-dependent. A length is a fixed pitch that may overflow, with show-versus-clip left to the consumer. When the at-least or spacing keys appear on the same element, `fo:line-height` wins. The ODF reading is not the XSL/CSS line-height model.

## Margins

`fo:margin` (§20.205), `fo:margin-bottom` (§20.206), and `fo:margin-top` (§20.209) take a `nonNegativeLength` or `percent` on graphic, header/footer, page-layout, paragraph, and table properties. `fo:margin-left` (§20.207) and `fo:margin-right` (§20.208) take a `length` or `percent` and also appear on `style:section-properties`. On a paragraph, a percentage resolves against the matching parent-style margin. Left- or center-aligned tables ignore the right margin; right- or center-aligned tables ignore the left margin. The shorthand and bottom keys reject `auto` and `inherit`; the top key rejects `inherit`.

## Graphic frame size defaults

On `style:graphic-properties`, `fo:max-height` (§20.210), `fo:max-width` (§20.211), `fo:min-height` (§20.212.1), and `fo:min-width` (§20.213) are `length` or `percent` defaults for frames created from that graphic style. On `style:header-footer-properties`, `fo:min-height` (§20.212.2) is a `length` floor for the header or footer itself.

## Orphans and widows

`fo:orphans` (§20.214) and `fo:widows` (§20.228) are `nonNegativeInteger` counts on `style:paragraph-properties`. `fo:widows` is the minimum number of lines that must remain at the top of a page, and it does not accept `inherit`.

## Page size

`fo:page-height` (§20.215) and `fo:page-width` (§20.216) are `length` values on `style:page-layout-properties`.

## Padding

`fo:padding` (§20.217) and the four side keys `fo:padding-bottom`, `fo:padding-left`, `fo:padding-right`, and `fo:padding-top` (§20.218–§20.221) are `nonNegativeLength` values on graphic, header/footer, page-layout, paragraph, and table-cell properties.

## Alignment and first-line indent

`fo:text-align` (§20.223; `start`, `end`, `left`, `right`, `center`, `justify`) applies to paragraphs and list levels. If neither this key nor `style:justify-single-word` (§20.301) is present, they default to `start` and `false`. `inherit`, `inside`, `outside`, and `string` are rejected. On a paragraph (§20.223.1), `start` and `end` follow writing direction. On a list level (§20.223.2), `start` is `left` and `end` is `right`; with `label-width-and-position` the label is aligned inside `text:min-label-width` unless it is wider, and with `label-alignment` that minimum is treated as 0 and the alignment point comes from `fo:margin-left` and `fo:text-indent` on `style:list-level-label-alignment`.

`fo:text-align-last` (§20.224; `start`, `center`, `justify`) is paragraph-only, defaults to `start`, and is ignored unless `fo:text-align` is also present. `fo:text-indent` (§20.225) is a `length`, or a `percent` on a common style resolved against the parent indent. A negative indent in the ODF namespace extends the paragraph content area so the first line can occupy the extra space.

## Bullet image width

`fo:width` (§20.229, `positiveLength`) on `style:list-level-properties` sizes an image bullet together with `fo:height` (§20.194). `auto` and `inherit` are not accepted.

## Wrap option

`fo:wrap-option` (§20.230; `no-wrap` | `wrap`) applies to `style:graphic-properties` and `style:table-cell-properties`. When wrapping is off, whether overflow stays visible or is clipped is implementation-defined; a consumer that hides it may still offer scrolling.

## Viewer checklist

- Route each of the 31 keys only from the containers in the host map; left/right margins also apply to sections, wrap-option to graphics and table cells, and min-height to both graphic styles and headers/footers.
- Honour `always` keeps on the listed hosts; reject integer keep strengths.
- Apply `fo:language` and `fo:script` only to Latin-script runs, and only with the paired country or language key.
- Resolve `fo:line-height` ahead of `style:line-height-at-least` and `style:line-spacing`; `normal` disables those two keys.
- Resolve paragraph margin and text-indent percentages against the parent style; drop the unused side margin on left-, right-, or center-aligned tables.
- Treat graphic max/min width and height as defaults for newly created frames; treat header/footer `fo:min-height` as a live length floor.
- Default `fo:text-align` to `start` when it and `style:justify-single-word` are omitted; ignore `fo:text-align-last` unless `fo:text-align` is present.
- On list levels, map `start`/`end` to `left`/`right` and honour label-width versus label-alignment mode.
- Do not combine a non-`none` `fo:text-transform` with a non-`normal` `fo:font-variant`.
- Size image bullets from `fo:width` together with `fo:height`.
- When `fo:wrap-option` is `no-wrap`, overflow visibility is implementation-defined.
