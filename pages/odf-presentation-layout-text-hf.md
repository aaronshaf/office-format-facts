---
id: "odf/presentation-layout-text-hf"
title: "ODF Impress Hidden Pages, Header/Footer Declarations, Text Fit, and Slide Lists"
format: "ODF Impress"
elements: ["draw:page","presentation:footer-decl","presentation:placeholder","style:drawing-page-properties","style:graphic-properties","text:list","text:list-style"]
facts: ["odf.impress.hiddenPage","odf.impress.headerFooterDecls","odf.impress.masterLayout","odf.draw.textAutofit","odf.draw.textLists","odf.impress.masterOutlineStyles","odf.impress.listLevelStyles","odf.impress.pageLayoutPlaceholders","odf.impress.hfDeclResolution","odf.draw.fitAndShrinkModes","odf.impress.frameClassRoles","odf.impressLayoutTextHf.viewer"]
tests: ["corpus/odp/p06-hidden-hf-bullets.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Impress Hidden Pages, Header/Footer Declarations, Text Fit, and Slide Lists

**What a viewer does with it:** respect `presentation:visibility="hidden"` in show mode, resolve named `presentation:header-decl`/`footer-decl`/`date-time-decl` blocks gated by drawing-page display attributes, separate master styling from page placeholder layouts, handle box grow/shrink flags and padding, and convert nested `text:list` depths to zero-based outline levels.

## Page visibility, placeholders, and header/footer declarations

A `style:drawing-page-properties` entry with `presentation:visibility="hidden"` hides the referencing `draw:page` during slide shows. Reusable text declarations inside `office:presentation` (`header-decl`, `footer-decl`, `date-time-decl` with `source="fixed"|"current-date"`) attach by name (`presentation:use-footer-name`, `presentation:use-header-name`, `presentation:use-date-time-name`) and render into master `header`/`footer`/`date-time`/`page-number` frames when the corresponding `presentation:display-*` attribute allows it. `style:presentation-page-layout` defines `presentation:placeholder` slots (`@presentation:object` + `svg:x/y/width/height`), while slide frames distinguish roles via `@presentation:class`, suppressing prompt text when `@presentation:placeholder="true"` and keeping explicit box geometry when `@presentation:user-transformed="true"`.

## Master outline styles, text fit, and list styling

Master-scoped `style:style[@style:family="presentation"]` entries (`title`, `subtitle`, `notes`, `backgroundobjects`, and `outline1`..`outline9`) cascade across outline depths via `@style:parent-style-name` and `@presentation:style-name`. Graphic styles toggle shape growth (`draw:auto-grow-width`, `draw:auto-grow-height`) or text scaling (`draw:fit-to-size` vs overflow-triggered `style:shrink-to-fit`) alongside directional `fo:padding-*` insets. Slide bullet and numbering lists nest `text:list` structures inside `draw:text-box`, formatted per level by `text:list-level-style-bullet`, `text:list-level-style-number`, and `text:list-level-style-image` with `style:list-level-properties` spacing (`depth - 1` → `0..8`).

- Pair `draw:master-page-name` with `presentation:presentation-page-layout-name` cleanly.
- Skip footer declarations when `presentation:display-footer="false"` is active.
- Saturate `depth - 1` cleanly when converting shallow or top-level paragraphs.
