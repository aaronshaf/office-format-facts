---
id: "odf/presentation-slides"
title: "ODF presentations, master pages, placeholders, and frames"
format: "OpenDocument Presentation"
elements: ["office:presentation","draw:page","draw:frame","draw:text-box","presentation:notes"]
facts: ["odf.impress.container","odf.impress.pageGeometry","odf.impress.placeholders","odf.impress.textBox","odf.impress.zOrder","odf.impress.notes","odf.impress.viewer"]
tests: ["corpus/odp/p01-title-body-slide.odp", "corpus/odp/p02-notes-zorder.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF presentations, frames, and placeholders

**What a viewer does with it:** render ordered `draw:page` elements from `office:presentation`, read slide width/height via each page's linked master-page layout, position `draw:frame` boxes using SVG coordinates, sort paint order by `draw:z-index`, and exclude speaker notes and unpopulated prompt placeholders.

## Slide deck, geometry, and frames

Slides appear sequentially as `draw:page` inside `office:body/office:presentation`. Each page references a `style:master-page` via `draw:master-page-name` to obtain slide `fo:page-width` and `fo:page-height`. Positioned shapes and `draw:text-box` containers sit in `draw:frame` with `svg:x`, `svg:y`, `svg:width`, and `svg:height`.

## Placeholders, paint order, and speaker notes

`draw:frame/@presentation:class` identifies roles (`title`, `subtitle`, `outline`, `notes`, `page-number`, `date-time`, `footer`, `graphic`, `table`), while `presentation:placeholder="true"` flags empty template prompts. Frames paint according to `draw:z-index` (or document order when equal/omitted), and `presentation:notes` stores speaker notes outside main slide frames.

## Viewer checklist

- Look up slide dimensions on the `style:page-layout` bound to each `draw:page` master page.
- Skip `presentation:notes` and unpopulated `presentation:placeholder="true"` boxes on main slide canvas.
- Sort `draw:frame` elements by `draw:z-index` preserving document order on ties.
