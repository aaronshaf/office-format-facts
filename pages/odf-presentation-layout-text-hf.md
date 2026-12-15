---
id: "odf/presentation-layout-text-hf"
title: "ODF Impress Hidden Pages, Header/Footer Declarations, Text Fit, and Slide Lists"
format: "ODF Impress"
elements: ["draw:page","presentation:footer-decl","presentation:placeholder","presentation:notes","style:handout-master","style:drawing-page-properties","style:graphic-properties","text:list","text:list-style"]
facts: ["odf.impress.hiddenPage","odf.impress.headerFooterDecls","odf.impress.masterLayout","odf.draw.textAutofit","odf.draw.textLists","odf.impress.masterOutlineStyles","odf.impress.listLevelStyles","odf.impress.pageLayoutPlaceholders","odf.impress.hfDeclResolution","odf.draw.fitAndShrinkModes","odf.impress.frameClassRoles","odf.impress.notesAndHandoutMaster","odf.impress.lineHeightAndFitToSize","odf.impressLayoutTextHf.viewer"]
tests: ["corpus/odp/p06-hidden-hf-bullets.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Impress Hidden Pages, Header/Footer Declarations, Text Fit, and Slide Lists

**What a viewer does with it:** check `presentation:visibility="hidden"` in show mode, resolve named `presentation:header-decl`/`footer-decl`/`date-time-decl` blocks gated by drawing-page display attributes, separate master styling from page placeholder layouts, resolve notes and handout masters, handle grow/shrink flags and padding, and map nested `text:list` depths to 0-based outline levels.

## Page visibility, placeholders, notes/handouts, and header/footer declarations

A `style:drawing-page-properties` entry with `presentation:visibility="hidden"` (default `"visible"`) hides the referencing `draw:page` during slide shows. Shared declarations inside `office:presentation` (`presentation:header-decl`, `presentation:footer-decl`, and `presentation:date-time-decl` carrying `@presentation:source` `'fixed'|'current-date'` and `@style:data-style-name`) bind to `draw:page` via `@presentation:use-header-name`, `@presentation:use-footer-name`, and `@presentation:use-date-time-name`, rendering into master frames (`presentation:class="header"|"footer"|"date-time"|"page-number"`) when the slide's `presentation:display-header`, `presentation:display-footer`, `presentation:display-date-time`, and `presentation:display-page-number` attributes allow it.

`draw:page/@draw:master-page-name` binds master background and shapes in `styles.xml`, while `@presentation:presentation-page-layout-name` selects placeholder slot rectangles (`@presentation:object`, `svg:x/y/width/height` in CSS/ODF lengths or percentages) from `style:presentation-page-layout/presentation:placeholder`. Slide frames classify 16 roles via `draw:frame/@presentation:class` — text/structure (`title`, `subtitle`, `outline`, `text`, `notes`), visual objects (`graphic`, `object`, `chart`, `table`, `orgchart`), page previews (`page`, `handout`), and running chrome (`header`, `footer`, `date-time`, `page-number`) — suppressing template prompt output when `@presentation:placeholder="true"` and keeping explicit `svg:x/y/width/height` geometry when `@presentation:user-transformed="true"`.

`draw:page/presentation:notes` (and `style:master-page/presentation:notes` as the master template) pairs a `draw:page-thumbnail` preview with a `presentation:class="notes"` text frame, while `office:master-styles/style:handout-master` defines multi-slide print layouts via `draw:page-thumbnail` slots, `@style:page-layout-name`, and `@presentation:presentation-page-layout-name`; both `presentation:notes` and `style:handout-master` accept `@presentation:use-header-name`, `@presentation:use-footer-name`, and `@presentation:use-date-time-name`.

## Master outline styles, text fit, and list styling

Master-scoped `style:style[@style:family="presentation"]` entries in `styles.xml/office:styles` (`title`, `subtitle`, `notes`, `backgroundobjects`, and `outline1`..`outline9`) cascade across outline depths via `@style:parent-style-name` and `draw:frame/@presentation:style-name`. On `style:graphic-properties`, `draw:fit-to-size` (boolean or `'shrink-to-fit'` in ODF 1.4, scaling both font size and paragraph `fo:line-height` / `style:line-height-at-least` / `style:line-spacing` proportionally inside `draw:text-box`) scales text glyphs to fill the fixed rectangle, `style:shrink-to-fit` reduces font size only on overflow, `draw:auto-grow-height` expands height (superseding vertical shrink when `true`), `draw:auto-grow-width` expands width, and `fo:padding`/`fo:padding-*` set box insets.

Bulleted and numbered slide paragraphs nest `text:list/text:list-item` inside `draw:text-box`, mapping 1-based list depth to 0-based outline levels `0..8` (`depth - 1` clamped to `0..8`) and formatting levels in `text:list-style` via `text:list-level-style-bullet` (`@text:bullet-char`, `@style:num-prefix`, `@style:num-suffix`), `text:list-level-style-number` (`@style:num-format`, `@text:start-value`), `text:list-level-style-image` (`@xlink:href` or inline `office:binary-data`), `style:list-level-properties`, and `style:text-properties`.

## Viewer checklist

- Resolve footer, header, and date-time declarations on `draw:page` only when the matching drawing-page display flag is true.
- Check `presentation:visibility="hidden"` on the slide drawing-page style when building show playlists.
- Compute zero-based outline level from 1-based `text:list` nesting depth clamped to `0..8`.
