---
id: "odf/presentation-smil-style-properties"
title: "ODF presentation, SMIL, and style properties (ODF 1.4 Part 3 §20.231–§20.268)"
format: "ODF 1.4 Schema"
elements: ["style:drawing-page-properties","style:paragraph-properties","style:graphic-properties","style:header-footer-properties","style:page-layout-properties","style:table-cell-properties","style:table-column-properties","style:text-properties","style:chart-properties","style:section-properties","style:master-page","draw:page"]
facts: ["odf.presentationSmilStyleProperties.hostMap","odf.presentationSmilStyleProperties.masterPageBackgroundAndPlaceholderVisibility","odf.presentationSmilStyleProperties.slideDurationAndVisibility","odf.presentationSmilStyleProperties.legacyPageTransitions","odf.presentationSmilStyleProperties.smilTransitionAttributes","odf.presentationSmilStyleProperties.autoIndentContextualSpacingAndTransparency","odf.presentationSmilStyleProperties.doubleBorderLineWidths","odf.presentationSmilStyleProperties.cellProtectDecimalsAndColumnWidth","odf.presentationSmilStyleProperties.asianAndComplexCountry","odf.presentationSmilStyleProperties.cellDiagonalsAndDirection","odf.presentationSmilStyleProperties.dynamicSpacingAndFirstPageNumber","odf.presentationSmilStyleProperties.editableSectionsAndBoxes","odf.presentationSmilStyleProperties.flowWithText","odf.presentationSmilStyleProperties.fontCharset","odf.presentationSmilStyleProperties.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF presentation, SMIL, and style properties (presentation:background-objects-visible–style:font-charset)

**What a viewer does with it:** apply the 38 style-property attributes in ODF 1.4 Part 3 §20.231–§20.268 — master-page background and placeholder visibility, slide duration, legacy and SMIL page transitions, automatic first-line indent and contextual spacing, background transparency, double-border widths, cell protection and column width, Asian/complex country codes, cell diagonals and glyph direction, header/footer growth, first-page numbering, editable regions, flow-with-text, and Latin font charset.

## Concepts

Of the 38 attributes, 15 live only on `style:drawing-page-properties` (§17.25): eleven `presentation:*` keys and four `smil:*` keys. Two paragraph-only keys control indent and adjoining-paragraph spacing; `style:background-transparency` is shared with graphic properties. Five `style:border-line-width*` keys apply to graphic, header/footer, page-layout, paragraph, and table-cell properties when the matching FO border is `double`. Six table-cell keys cover protection, decimal places, and diagonals; `style:direction` is also valid on charts. The remaining keys are one each on table-column, header/footer, page-layout, and graphic properties, plus `style:editable` on graphic and section properties and three text-property keys.

## Master background and placeholders

On `style:drawing-page-properties`, six booleans independently show or hide master-page layers while a presentation page is displayed. `presentation:background-visible` (§20.232) is the master background fill; `presentation:background-objects-visible` (§20.231) is the objects sitting in that background. `presentation:display-date-time` (§20.233) and `presentation:display-page-number` (§20.236) toggle master shapes whose presentation class is `date-time` or `page-number`. `presentation:display-header` (§20.235) and `presentation:display-footer` (§20.234) toggle the header and footer shapes.

## Slide duration and visibility

`presentation:duration` (§20.237, `duration`) is how long the page stays on screen. `presentation:visibility` (§20.241; `visible` | `hidden`) hides the `draw:page` content during a slide show when set to `hidden`.

## Legacy page transitions

`presentation:transition-speed` (§20.238; `slow`, `medium`, `fast`) maps to implementation-defined timings with a strict fast > medium > slow order. `presentation:transition-style` (§20.239) names the visual uncover effect (`none`, `random`, fade/move/uncover families, stripes, lines, checkerboard, clock wipes, open/close, wavy lines, spirals, rolls, stretches, interlocking stripes, `fly-away`, `dissolve`, `melt`). `presentation:transition-type` (§20.240; `manual`, `automatic`, `semi-automatic`) chooses whether the page change and shape effects start on their own or wait for the user. These three keys are retained for compatibility; `smil:type` is preferred, and when it is present the style and type keys should be ignored.

## SMIL transition attributes

`smil:type` (§20.245, `string`) names a SMIL 2.0 transition family (SMIL 2.0 §12.8). `smil:subtype` (§20.244, `string`) selects a family member, `smil:direction` (§20.242; `forward` | `reverse`) plays it forward or backward, and `smil:fadeColor` (§20.243, `color`) supplies the fade color. All four sit on `style:drawing-page-properties`.

## Indent, contextual spacing, and transparency

`style:auto-text-indent` (§20.246, boolean) on a paragraph indents the first line from the current font size and causes `fo:text-indent` to be ignored when true. `style:contextual-spacing` (§20.255, boolean, default `false`) drops `fo:margin-bottom` of this paragraph and `fo:margin-top` of the next when both are true, the paragraphs share a content area, and they resolve to the same common paragraph style. `style:background-transparency` (§20.247, `zeroToHundredPercent`) on graphic or paragraph properties is the transparency of the paragraph background color.

## Double-border line widths

`style:border-line-width` (§20.248) and the four side keys (§20.249–§20.252) apply on graphic, header/footer, page-layout, paragraph, and table-cell properties only when the matching FO border (§20.183) is `double`. Each value is three whitespace-separated `positiveLength` tokens: inner stroke, gap, outer stroke.

## Cell protection, decimals, and column width

`style:cell-protect` (§20.253) on `style:table-cell-properties` is evaluated only when the table is protected. Tokens are `none`, `hidden-and-protected`, or a whitespace-separated list of `protected` and/or `formula-hidden` (hiding a formula still allows replacing the cell, including with another formula; the combination locks the cell, hides the formula, and still shows the result). `style:decimal-places` (§20.258, `nonNegativeInteger`) is a fallback maximum fraction-digit count, evaluated only on a default style, for data styles that do not set their own count. `style:column-width` (§20.254, `positiveLength`) on `style:table-column-properties` is a fixed column width.

## Asian and complex country

On `style:text-properties`, `style:country-asian` (§20.256) applies to Asian-script characters and may be ignored without `style:language-asian` (§20.302). `style:country-complex` (§20.257) applies to complex-script characters and may be ignored without `style:language-complex` (§20.303). Both are `countryCode` values.

## Cell diagonals and glyph direction

`style:diagonal-bl-tr` (§20.259) and `style:diagonal-tl-br` (§20.261) are `string` border styles for the two spreadsheet-cell diagonals. `style:diagonal-bl-tr-widths` (§20.260) and `style:diagonal-tl-br-widths` (§20.262) give the inner/gap/outer `positiveLength` triple for a double-line diagonal. `style:direction` (§20.263; `ltr` | `ttb`) on chart or table-cell properties modifies `style:writing-mode` (§20.404): `ltr` keeps that writing mode, `ttb` stacks glyphs top to bottom without rotating them.

## Dynamic spacing and first-page number

`style:dynamic-spacing` (§20.264, boolean) on `style:header-footer-properties` lets the header or footer grow into the gap above or below the body before the body shrinks. `style:first-page-number` (§20.266) on `style:page-layout-properties` is an integer or `continue` (previous page number plus one); the default is 1.

## Editable sections and boxes

`style:editable` (§20.265, boolean) on graphic or section properties keeps a text box or section editable inside a read-only document when true.

## Flow with text

`style:flow-with-text` (§20.267, boolean) on `style:graphic-properties` is ignored for `as-char` and `page` anchors. When true, the shape moves with the text of its innermost layout environment (endnote, footnote, frame, header, footer, page body, or table cell), stays inside that environment along the text-flow axis (wrapping to the next environment or growing it if needed, and clamping backward overflow), and in a cell or frame is also kept inside on the cross axis. When false, it may sit anywhere on the anchor's page.

## Font charset

`style:font-charset` (§20.268, `textEncoding`) on `style:text-properties` applies only to Latin-script characters and is ignored unless `fo:font-family` is present. `x-symbol` means the font is not Unicode-mapped (it may still use the private-use area). A Unicode encoding name means it is Unicode-mapped. Other encoding names in XML 1.0 encoding-declaration syntax are deprecated. `style:font-name` is the preferred way to identify the font.

## Viewer checklist

- Route the 15 presentation and SMIL keys only from `style:drawing-page-properties`.
- Paint or omit master background, background objects, and date-time/header/footer/page-number placeholders from the six independent booleans.
- Skip a slide whose `presentation:visibility` is `hidden`; otherwise hold it for `presentation:duration`.
- When `smil:type` is present, ignore `presentation:transition-style` and `presentation:transition-type`.
- When `style:auto-text-indent` is true, ignore `fo:text-indent`; collapse adjoining same-style paragraph margins only when both sides set `style:contextual-spacing`.
- Apply `style:border-line-width*` triples only to FO borders whose style is `double`.
- Evaluate `style:cell-protect` only on a protected table, and `style:decimal-places` only on a default style.
- Apply `style:country-asian` and `style:country-complex` only to their script types and only with the matching `style:language-*` key.
- Paint cell diagonals from the two style strings plus optional double-line width triples; `ttb` stacks glyphs without rotation.
- Let `style:dynamic-spacing` grow the header or footer into the body gap before shrinking the body; default `style:first-page-number` to 1.
- Honour `style:editable` in read-only documents; apply `style:flow-with-text` only to anchors that are not `as-char` or `page`.
- Read `style:font-charset` only for Latin runs with `fo:font-family` present, and prefer `style:font-name`.
