---
id: "wml/sections-pages"
title: "Word sections, page geometry, and headers/footers"
format: "OOXML WordprocessingML"
elements: ["w:sectPr","w:pgSz","w:pgMar","w:headerReference","w:footerReference","w:titlePg","w:cols"]
facts: ["wml.sectPr.placement","wml.sectPr.type","wml.pgSz","wml.pgMar","wml.headerFooter.refs","wml.titlePg","wml.evenAndOddHeaders","wml.headerFooter.inherit","wml.cols","wml.sectPr.viewer"]
tests: ["corpus/docx/t13-page-layout-landscape.docx","corpus/docx/t14-headers-footers-titlepg.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word sections, page geometry, and headers/footers

**What a viewer does with it:** resolve each section's page box and active header/footer parts before breaking paragraphs across pages.

## Section boundaries

The final section ends with a trailing `w:sectPr` directly inside `w:body`. Earlier sections close inside a paragraph's `w:pPr/w:sectPr`. Each section carries `w:type` (`nextPage` by default, or `continuous`, `evenPage`, `oddPage`, `nextColumn`).

## Page size and margins

`w:pgSz` gives page dimensions `w:w` and `w:h` in twips plus `w:orient` (`portrait` or `landscape`). Landscape sections already swap `w:w` and `w:h` in the XML.

`w:pgMar` supplies body margins (`w:top`, `w:right`, `w:bottom`, `w:left`, `w:gutter`) and header/footer offsets (`w:header`, `w:footer`). Top and bottom margins place the main body frame, whereas header and footer distances measure independently from the physical top and bottom edges. Multi-column layout uses `w:cols` (`w:num`, `w:space`, `w:col`).

## Headers and footers

`w:headerReference` and `w:footerReference` map `w:type` (`default`, `first`, `even`) through `r:id` to separate header/footer XML parts:

- `w:titlePg` on `w:sectPr` enables the `first` slot on page 1 of that section.
- `w:evenAndOddHeaders` in `/word/settings.xml` activates `even` slots on even pages across the document; without it, even pages render `default`.
- Omitting a slot inherits from the closest preceding section that defines it; linking an empty part breaks inheritance (Word confirmation pending).

## Viewer checklist

- Clamp body dimensions against left/right and top/bottom margins before pagination.
- Resolve `first` before `even` before `default` for each page in the section.
- Walk preceding sections when a section leaves a slot unlinked.
