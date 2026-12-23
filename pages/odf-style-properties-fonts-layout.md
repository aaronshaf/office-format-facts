---
id: "odf/style-properties-fonts-layout"
title: "ODF style properties: fonts and layout (ODF 1.4 Part 3 §20.269–§20.330)"
format: "ODF 1.4 Schema"
elements: ["style:text-properties","style:list-level-properties","style:paragraph-properties","style:page-layout-properties","style:graphic-properties","style:table-properties","style:table-row-properties","style:table-cell-properties"]
facts: ["odf.styleFontsLayoutProperties.hostMap","odf.styleFontsLayoutProperties.asianAndComplexFontCharsetFamilyGenericPitch","odf.styleFontsLayoutProperties.latinFontGenericPitchAndStyleName","odf.styleFontsLayoutProperties.fontFaceNameReferences","odf.styleFontsLayoutProperties.fontIndependentLineSpacing","odf.styleFontsLayoutProperties.fontReliefSizesAndRelativeSizes","odf.styleFontsLayoutProperties.fontStyleWeightStyleNamesAndKerning","odf.styleFontsLayoutProperties.languageAsianAndComplex","odf.styleFontsLayoutProperties.paragraphJoinBorderJustifyAndLineMetrics","odf.styleFontsLayoutProperties.footnoteMaxHeightAndLayoutGrid","odf.styleFontsLayoutProperties.horizontalPosAndRel","odf.styleFontsLayoutProperties.tableBreakRowHeightAndGlyphOrientation","odf.styleFontsLayoutProperties.graphicMirrorWrapOverflow","odf.styleFontsLayoutProperties.pageNumberingMasterSwitchAndPrintOptions","odf.styleFontsLayoutProperties.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF style properties: fonts and layout (style:font-charset-asian–style:print)

**What a viewer does with it:** apply the 62 style-property attributes in ODF 1.4 Part 3 §20.269–§20.330 — Asian, complex, and Latin font metadata, paragraph line metrics and border joining, page footnote height and Asian layout grids, frame horizontal alignment, table breaks and cell glyph orientation, graphic mirroring and overflow, and page-numbering, tray, and spreadsheet print options.

## Concepts

Twenty-nine keys apply to `style:text-properties`, plus `style:font-name` on list levels. Seven paragraph keys control font-independent spacing, joined borders, justification of single words, line-break strictness, minimum line height, fixed line gap, and master-page page numbers. Eighteen `style:page-layout-properties` keys cover footnotes, the full layout-grid family, numbering format and affixes, paper tray, and spreadsheet print components. Five graphic keys position frames horizontally, mirror images, cap wrap columns, and handle text-box overflow. Tables expose may-break-between-rows, min row height, shared `style:page-number`, and vertical glyph orientation on cells.

## Asian and complex font charset, family, generic, and pitch

On `style:text-properties`, `style:font-charset-asian` (§20.269) and `style:font-charset-complex` (§20.270) are `textEncoding` values evaluated only for Asian or complex script (§20.358), ignored without `style:font-family-asian` or `style:font-family-complex`, and superseded in practice by `style:font-name-asian` / `style:font-name-complex`. Values work like Latin `style:font-charset`: `x-symbol` means non–Unicode-mapped glyphs; Unicode encoding names mean Unicode semantics; other encodings are deprecated.

`style:font-family-asian` and `style:font-family-complex` (§20.271–§20.272) are `string` families per XSL §7.8.2. `style:font-family-generic-asian` and `style:font-family-generic-complex` (§20.274–§20.275) accept `roman`, `swiss`, `modern`, `decorative`, `script`, or `system` but require `fo:font-family` on the same element. `style:font-pitch-asian` and `style:font-pitch-complex` (§20.281–§20.282) are `fixed` or `variable`, also gated on `fo:font-family`.

## Latin generic family, pitch, and style name

`style:font-family-generic` (§20.273), `style:font-pitch` (§20.280), and `style:font-style-name` (§20.291) apply to Latin script only, are ignored without `fo:font-family`, and should give way to `style:font-name` when naming a full font face. Generic and pitch enumerated values match the Asian/complex sets.

## Font face name references

`style:font-name` (§20.277) on text or list-level properties, `style:font-name-asian` (§20.278), and `style:font-name-complex` (§20.279) each name a `style:font-face` (§16.23) whose `style:name` matches the attribute value, scoped to Latin, Asian, or complex runs respectively.

## Font-independent line spacing

`style:font-independent-line-spacing` (§20.276, boolean) on `style:paragraph-properties` uses only `fo:font-size`, `style:font-size-asian`, and `style:font-size-complex` heights when true, instead of full font vertical metrics.

## Font relief, sizes, and relative sizes

`style:font-relief` (§20.283) is `none`, `embossed`, or `engraved`. `style:font-size-asian` and `style:font-size-complex` (§20.284–§20.285) accept `positiveLength` or `percent`; percents apply only in common styles and resolve against the parent style height. `style:font-size-rel`, `style:font-size-rel-asian`, and `style:font-size-rel-complex` (§20.286–§20.288) are `length` deltas from the parent style size and cannot appear in automatic styles.

## Font style, weight, style names, and kerning

Asian and complex `style:font-style-*` (§20.289–§20.290) are `normal`, `italic`, or `oblique`; `fo:font-style` covers other characters. `style:font-style-name-asian` and `style:font-style-name-complex` (§20.292–§20.293) are strings requiring `fo:font-family`. `style:font-weight-asian` and `style:font-weight-complex` (§20.294–§20.295) accept `normal`, `bold`, or `100`–`900`; `fo:font-weight` covers Latin. `style:letter-kerning` (§20.316, boolean) enables or disables kerning on `style:text-properties`.

## Language (Asian and complex)

`style:language-asian` and `style:language-complex` (§20.302–§20.303) are `languageCode` values for their script classes and may be ignored unless paired with `style:country-asian` or `style:country-complex`.

## Paragraph borders, justification, and line metrics

`style:join-border` (§20.300, boolean, default `true`) merges a paragraph border with the next when borders, double widths, padding, margins, and text-indent satisfy the long rule list in the spec. `style:justify-single-word` (§20.301) has no effect without justified `fo:text-align` and `fo:text-align-last` (each default `start`). `style:line-break` (§20.315) is `normal` or `strict`. `style:line-height-at-least` (§20.317, `nonNegativeLength`) and `style:line-spacing` (§20.318, `length`) are disabled while `fo:line-height` is `normal`.

## Footnote height and layout grid

`style:footnote-max-height` (§20.296, `length`) caps the footnote area; `0cm` means unlimited. Layout grid keys on `style:page-layout-properties` enable Asian grids: `style:layout-grid-mode` (§20.309) is `none`, `line`, or `both`; `style:layout-grid-standard-mode` (§20.314) chooses square cells versus standard paper mode (base width applies only when true; ruby height applies only when false); supporting keys set base height and width, colors, display, print, ruby placement, line count, and snap-to when mode is `both` with standard mode true. `layout-grid-standard-mode` is ignored outside the default page layout.

## Horizontal frame position

`style:horizontal-pos` (§20.298) and `style:horizontal-rel` (§20.299) on `style:graphic-properties` align a frame within an area (`page`, margins, frame, paragraph, or `char`). `inside`, `outside`, and `from-inside` swap edges on odd versus even pages; `svg:x` is ignored for text documents unless pos is `from-left` or `from-inside`. Tables 20–21 constrain valid pairs with `text:anchor-type`.

## Table breaks, row height, and glyph orientation

`style:may-break-between-rows` (§20.319) allows or forbids page breaks inside a table. `style:min-row-height` (§20.320) sets a minimum row height. `style:glyph-orientation-vertical` (§20.297) on cells accepts `auto` or zero angles (`0`, `0deg`, `0rad`, `0grad`) to disable vertical orientation per SVG §10.7.3.

## Graphic mirror, wrap limit, and overflow

`style:mirror` (§20.321) combines `none`, `vertical`, and horizontal tokens (including parity-specific horizontal flips). `style:number-wrapped-paragraphs` (§20.326) is `no-limit` or a `positiveInteger` when wrap is `left`, `right`, `parallel`, or `dynamic` on paragraph or character anchors. `style:overflow-behavior` (§20.327) is `clip` or `auto-create-new-frame` for overflowing text boxes.

## Page numbers, numbering format, tray, and print

`style:page-number` (§20.328) on paragraph or table styles sets `auto` or an explicit starting page number when switching master pages. On page layout, `style:num-format` (§20.322) selects digit or letter sequences (or empty), `style:num-letter-sync` (§20.323) chooses overflow digit rules, and `style:num-prefix` / `style:num-suffix` (§20.324–§20.325) add affixes (also for bullets). `style:paper-tray-name` (§20.329) is `default` or a tray `string`. `style:print` (§20.330) lists spreadsheet layers to print: `headers`, `grid`, `annotations`, `objects`, `charts`, `drawings`, `formulas`, and/or `zero-values`.

## Viewer checklist

- Route all 62 keys only from their listed host elements.
- Prefer `style:font-name*` over legacy charset, family, generic, pitch, and style-name keys.
- Apply Asian and complex font keys only to their script classes; read charset only with matching `style:font-family-*`.
- Use `style:font-size-rel*` only outside automatic styles; skip `style:line-height-at-least` and `style:line-spacing` when `fo:line-height` is `normal`.
- Join paragraph borders only when `style:join-border` is true and the §20.300 equality rules hold.
- Pair `style:language-asian` and `style:language-complex` with the matching `style:country-*` keys.
- Cap footnotes with `style:footnote-max-height` unless the length is zero.
- Honor `style:layout-grid-standard-mode` only on the default page layout; apply snap-to only in `both` mode with standard mode true.
- Check `style:horizontal-pos` / `style:horizontal-rel` against `text:anchor-type` tables before using `svg:x`.
- Respect `style:may-break-between-rows`, `style:min-row-height`, and `style:glyph-orientation-vertical` on tables.
- Apply mirror, wrap limits, and overflow only on graphic properties with valid wrap anchors.
- Set master-page page numbers and page-layout numbering, tray, and spreadsheet print layers from the corresponding keys.