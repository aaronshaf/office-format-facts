---
id: "odf/presentation-layout-text-hf"
title: "ODF Impress Hidden Pages, Header/Footer Declarations, Text Fit, and Slide Lists"
format: "ODF Impress"
elements: ["draw:page","presentation:footer-decl","style:drawing-page-properties","style:graphic-properties","text:list"]
facts: ["odf.impress.hiddenPage","odf.impress.headerFooterDecls","odf.impress.masterLayout","odf.draw.textAutofit","odf.draw.textLists","odf.impressLayoutTextHf.viewer"]
tests: ["corpus/odp/p06-hidden-hf-bullets.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Impress Hidden Pages, Header/Footer Declarations, Text Fit, and Slide Lists

**What a viewer does with it:** respect `presentation:visibility="hidden"` in show mode, resolve named `presentation:header-decl`/`footer-decl`/`date-time-decl` blocks gated by drawing-page display attributes, separate master styling from page placeholder layouts, handle box grow/shrink flags and padding, and convert nested `text:list` depths to zero-based outline levels.

## Page visibility and header/footer declarations

A `style:drawing-page-properties` entry with `presentation:visibility="hidden"` hides the referencing `draw:page` during slide shows. Reusable text declarations inside `office:presentation` attach by name (`presentation:use-footer-name`, `presentation:use-header-name`, `presentation:use-date-time-name`) and render when the corresponding `presentation:display-*` attribute allows it.

## Text boxes and outline list nesting

Graphic styles toggle shape growth (`draw:auto-grow-width`, `draw:auto-grow-height`) or text shrinking (`style:shrink-to-fit`) alongside directional `fo:padding-*` insets. Slide bullet and numbering lists nest `text:list` structures inside `draw:text-box`, where 1-based depth maps to zero-based levels `0..8`.

- Pair `draw:master-page-name` with `presentation:presentation-page-layout-name` cleanly.
- Skip footer declarations when `presentation:display-footer="false"` is active.
- Saturate `depth - 1` cleanly when converting shallow or top-level paragraphs.
