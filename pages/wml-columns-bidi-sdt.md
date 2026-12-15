---
id: "wml/columns-bidi-sdt"
title: "Word columns, bidirectional text, outline levels, and SDTs"
format: "OOXML WordprocessingML"
elements: ["w:cols","w:bidi","w:rtl","w:outlineLvl","w:sdt","w:sdtContent","mc:AlternateContent","w:txbxContent"]
facts: ["wml.sectPr.cols","wml.sectPr.vAlign","wml.sectPr.bidi","wml.rPr.rtl","wml.pPr.outlineLvl","wml.sdt","wml.mc.alternateContent","wml.txbxContent","wml.bidi.tableAndGutter","wml.heading.styleMapping","wml.sdt.contexts","wml.sdt.placeholderAndMeta","wml.columnsBidiSdt.viewer"]
tests: ["corpus/docx/t24-columns-bidi-sdt.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word columns, BiDi, outline levels, and wrappers

**What a viewer does with it:** size equal or custom multi-column sections, honor section/table/run BiDi directionality, map outline levels and built-in heading styles, unwrap SDTs and text boxes, and select one branch inside `mc:AlternateContent`.

## Multi-column sections and vertical alignment

`w:sectPr/w:cols` configures column count (`w:num`, default `1`), inter-column gutter gap (`w:space`, default `720` twips), `w:equalWidth` (computing `(contentWidth - (num - 1) * gap) / num`), and vertical separator rule `w:sep`. When `w:equalWidth` is off (`0`/`false`) and `w:col` children exist (up to 45), parent `w:cols/@w:space` is ignored in favor of each `w:col/@w:space` (default `0`) alongside `w:col/@w:w`, and omitted `w:num` falls back to the `w:col` child count. `w:sectPr/w:vAlign` aligns section content vertically (`top` default, `center`, `both`, `bottom`).

## BiDi, language tags, and outline levels

`w:sectPr/w:bidi` orders multi-column sequences right-to-left and swaps default section RTL direction, while `w:sectPr/w:rtlGutter` moves the binding gutter to the right edge and `w:tblPr/w:bidiVisual` places table grid column 0 on the right. At the run level, `w:rPr/w:rtl` marks weak characters and embedding RTL alongside `w:rPr/w:lang` (`w:val`, `w:eastAsia`, `w:bidi`), while inline `w:r/w:dir` (embedding) and `w:r/w:bdo` (override) force `@w:val` (`ltr` or `rtl`).

`w:pPr/w:outlineLvl` uses `0..8` for heading levels `1..9` and `9` for body paragraphs. Word forces built-in `Heading1` through `Heading9` paragraph styles (`w:pStyle`) to outline levels `0..8`, overriding any conflicting direct or style `w:outlineLvl`. Outline levels are purely structural and imply no bold weight or enlarged font size, so HTML viewers emitting `<h1>`..`<h6>` must reset user-agent heading `font-size` and `font-weight`.

## Structured document tags, text boxes, and AlternateContent

`w:sdt` wraps content across four contexts—block (`w:body`/`w:tc` wrapping `w:p`/`w:tbl`), inline (`w:p` wrapping `w:r`), row (`w:tbl` wrapping `w:tr`), and cell (`w:tr` wrapping `w:tc`)—with sequence `w:sdtPr`, `w:sdtEndPr`, and `w:sdtContent`. `w:sdtPr` metadata includes `w:showingPlcHdr` (unedited placeholder flag), `w:placeholder` (`w:docPart/@w:val`), `w:temporary` (strip `w:sdt` wrapper after edit), `w:alias`, `w:tag`, and `w:dataBinding` (`@w:xpath`, `@w:prefixMappings`, `@w:storeItemID`).

`w:txbxContent` embeds `w:p` and `w:tbl` blocks inside DrawingML shape containers such as `wps:txbx`. For `mc:AlternateContent`, evaluate `mc:Choice/@Requires` in document order and render only the first branch whose prefixes the viewer supports, or else `mc:Fallback`.

## Viewer checklist

- Descend through `w:sdtContent` (all four contexts) and `w:txbxContent` rather than dropping nested blocks.
- Render exactly one branch of `mc:AlternateContent`, never both `mc:Choice` and `mc:Fallback`.
- Convert `0..8` `w:outlineLvl` (and `Heading1`..`Heading9` styles) to 1-based headings, treat `9` as body text, and reset HTML UA heading `font-size`/`font-weight` so visual styling comes solely from resolved OOXML styles.
