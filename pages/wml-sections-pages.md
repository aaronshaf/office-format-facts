---
id: "wml/sections-pages"
title: "Word sections, page geometry, and headers/footers"
format: "OOXML WordprocessingML"
elements: ["w:sectPr","w:pgSz","w:pgMar","w:headerReference","w:footerReference","w:titlePg","w:cols"]
facts: ["wml.sectPr.placement","wml.sectPr.type","wml.pgSz","wml.pgMar","wml.headerFooter.refs","wml.titlePg","wml.evenAndOddHeaders","wml.headerFooter.inherit","wml.cols","wml.sectPr.pgNumType","wml.sectPr.pgBorders","wml.sectPr.viewer","wml.sectPr.emptyCarrierParagraph","wml.sectPr.continuousPgSzVsMargins","wml.sectPr.oddEvenParityWithRestart","wml.sectPr.headerFooterMarginExpansion","wml.hdrFtr.floatingAndTrailingEmptyParaFlowHeight"]
tests: ["corpus/docx/t13-page-layout-landscape.docx","corpus/docx/t14-headers-footers-titlepg.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word sections, page geometry, and headers/footers

**What a viewer does with it:** resolve each section's page box, borders, page numbering, and active header/footer parts before breaking paragraphs across pages.

## Section boundaries and page geometry

The final (or sole) section ends with a trailing `w:sectPr` directly inside `w:body`, while earlier sections terminate inside `w:p/w:pPr/w:sectPr` (an empty run-less `w:p` carrying `w:sectPr` acts as a zero-height section boundary marker rather than rendering a blank line). `w:type/@w:val` selects the transition (`nextPage` by default, or `continuous`, `evenPage`, `oddPage`, `nextColumn`). Under `continuous`, margin or column changes remain on the same physical page, whereas a `w:pgSz` width/height/orientation change forces a new physical sheet. `oddPage`/`evenPage` parity follows the displayed (possibly `w:pgNumType/@w:start`-restarted) page number, and automatic blank parity pages still count toward numbering.

`w:pgSz` gives `w:w` and `w:h` in twips, `w:orient` (`portrait` or `landscape`), and optional printer paper `w:code`; producers store `w:w` and `w:h` already swapped for `landscape` sections (such as `w="15840"` and `h="12240"` for US Letter landscape). `w:pgMar` supplies signed `w:top` and `w:bottom` body margins (negative values fix exact distance ignoring header/footer growth), `w:left`, `w:right`, `w:gutter`, and edge-measured `w:header` / `w:footer` offsets; compact header/footer bands (including 1–2 row tables) fit inside `margin - distance` without moving the body frame unless they overflow that band, and both floating `wp:anchor` drawings and the schema-mandated trailing empty `<w:p/>` after a table inside `<w:hdr>`/`<w:ftr>` contribute `0pt` overflow push. Multi-column geometry uses `w:cols` (`w:num`, `w:space`, `w:equalWidth`, `w:sep`, and optional `w:col` children).

## Page numbering and page borders

`w:pgNumType` configures `w:fmt` (default `decimal`), optional `w:start` to restart the page counter (omitted continues the previous section), optional `w:chapStyle` (1-based heading level `1..9`), and `w:chapSep` (`hyphen`, `period`, `colon`, `emDash`, `enDash`).

`w:pgBorders` frames `w:top`, `w:left`, `w:bottom`, and `w:right` edges positioned by `w:offsetFrom` (`text` or `page`), filtered by `w:display` (`allPages`, `firstPage`, `notFirstPage`), and layered by `w:zOrder` (`front` or `back`).

## Headers and footers

`w:headerReference` and `w:footerReference` map `w:type` (`default`, `first`, `even`) via `r:id` to `word/header*.xml` or `word/footer*.xml` parts:

- `w:titlePg` on `w:sectPr` selects the `first` slot on the section's opening page.
- `w:evenAndOddHeaders` in `/word/settings.xml` activates `even` slots on even-numbered pages document-wide; when omitted or false, even pages fall back to `default`.
- Omitting a slot inherits it from the closest preceding section that defines it; referencing an empty header/footer part breaks inheritance (Microsoft Word behavior needs confirmation).

## Viewer checklist

- Clamp content dimensions against margins and ignore zero-area negative boxes.
- Resolve `first` before `even` before `default` for each page, walking preceding sections for unlinked slots.
- Apply `w:pgNumType` restarts and `w:pgBorders` display filters per section page.
