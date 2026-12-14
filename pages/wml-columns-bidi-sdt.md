---
id: "wml/columns-bidi-sdt"
title: "Word columns, bidirectional text, outline levels, and SDTs"
format: "OOXML WordprocessingML"
elements: ["w:cols","w:bidi","w:rtl","w:outlineLvl","w:sdt","w:sdtContent","mc:AlternateContent","w:txbxContent"]
facts: ["wml.sectPr.cols","wml.sectPr.vAlign","wml.sectPr.bidi","wml.rPr.rtl","wml.pPr.outlineLvl","wml.sdt","wml.mc.alternateContent","wml.txbxContent","wml.columnsBidiSdt.viewer"]
tests: ["corpus/docx/t24-columns-bidi-sdt.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word columns, BiDi, outline levels, and wrappers

**What a viewer does with it:** size equal or custom multi-column sections, mirror RTL sections and runs, normalize 0-based outline levels, unwrap `w:sdtContent` and shape `w:txbxContent`, and select one branch inside `mc:AlternateContent`.

## Multi-column sections and vertical alignment

`w:sectPr/w:cols` controls multi-column layouts (`w:num`, twip `w:space`, optional `w:equalWidth` and separator `w:sep`, or individual `w:col` widths). Equal-width columns divide remaining width after subtracting `(num - 1) * gap`. `w:sectPr/w:vAlign` aligns content vertically (`top` default, `center`, `both`, `bottom`).

## BiDi, language tags, and outline levels

`w:sectPr/w:bidi` flows multi-column sequences right-to-left, complementing paragraph-level `w:pPr/w:bidi`. `w:rPr/w:rtl` and `w:rPr/w:lang` assign directional embedding and BCP-47 locales per script slot. `w:pPr/w:outlineLvl` uses 0-based `0..8` for headings (`1..9`) and `9` for body paragraphs.

## Containers and AlternateContent

Viewers descend into `w:sdt/w:sdtContent` wrappers (checking `w:showingPlcHdr` for placeholder hints) and shape text boxes (`w:txbxContent`). On `mc:AlternateContent`, evaluate supported prefixes in `mc:Choice/@Requires` and render only the first matching `mc:Choice` or else `mc:Fallback`.

## Viewer checklist

- Unwrap `w:sdtContent` and `w:txbxContent` rather than dropping nested blocks.
- Render exactly one branch of `mc:AlternateContent`.
- Map `w:outlineLvl` `0..8` to heading levels `1..9` and treat `9` as body prose.
