---
id: "odf/presentation-slides"
title: "ODF presentations, master pages, placeholders, and frames"
format: "OpenDocument Presentation"
elements: ["office:presentation","draw:page","draw:frame","draw:text-box","presentation:notes"]
facts: ["odf.impress.container","odf.impress.pageGeometry","odf.impress.placeholders","odf.impress.textBox","odf.impress.zOrder","odf.impress.notes","odf.impress.masterAndPageLayoutChain","odf.impress.presentationPageLayoutAndNotes","odf.impress.layerSetVisibility","odf.impress.backgroundAndMasterVisibility","odf.impress.drawingPageStyleFallback","odf.impress.viewer"]
tests: ["corpus/odp/p01-title-body-slide.odp", "corpus/odp/p02-notes-zorder.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF presentations, frames, and placeholders

**What a viewer does with it:** iterate `draw:page` elements inside `office:body/office:presentation` (`application/vnd.oasis.opendocument.presentation`), follow the master-page and drawing-page style chains, filter `draw:layer-set` visibility and master-object toggles, paint frames by `@draw:z-index`, and exclude `presentation:notes` and empty `presentation:placeholder="true"` prompt frames from the slide canvas.

## Master pages, page layouts, and drawing-page style cascade

Every ODF document declares at least one `office:master-styles/style:master-page`. Each `draw:page` binds `@draw:master-page-name` -> `style:master-page[@style:name]` -> `@style:page-layout-name` -> `office:automatic-styles/style:page-layout/style:page-layout-properties` for `fo:page-width` and `fo:page-height`. `style:master-page` holds shared background shapes and chrome frames (`header`, `footer`, `date-time`, `page-number`) painted behind slide elements, while optional `office:master-styles/style:handout-master` arranges `draw:page-thumbnail` slots for multi-slide printouts.

`drawing-page` properties cascade across three steps:

1. `draw:page/@draw:style-name` and its `style:parent-style-name` chain (`style:family="drawing-page"`).
2. `style:master-page/@draw:style-name` (via `@draw:master-page-name`) and its parent chain.
3. `style:default-style[@style:family="drawing-page"]`, then spec defaults.

On `style:drawing-page-properties`, `@draw:background-size` selects `full` (`fo:page-width x fo:page-height`) or `border` (clipped inside `fo:margin-*`); `@presentation:background-visible` and `@presentation:background-objects-visible` toggle master background fills and static master shapes; and `presentation:display-header`, `display-footer`, `display-date-time`, and `display-page-number` control master chrome visibility.

## Placeholders, layers, z-order, and speaker notes

- **Frames & placeholders:** `draw:frame` (`svg:x`, `svg:y`, `svg:width`, `svg:height`) wraps `draw:text-box` (`text:p`, `text:list`). `@presentation:class` distinguishes 16 roles across text/notes (`title`, `subtitle`, `outline`, `text`, `notes`), embedded visuals (`graphic`, `chart`, `table`, `orgchart`, `object`), print previews (`page`, `handout`), and chrome (`header`, `footer`, `date-time`, `page-number`), while `presentation:placeholder="true"` flags empty template prompts. `@presentation:presentation-page-layout-name` references `office:styles/style:presentation-page-layout/presentation:placeholder` slot definitions used when re-applying layouts.
- **Layers & z-order:** `draw:layer-set` on `draw:page` or `style:master-page` overrides `office:master-styles/draw:layer-set`; `@draw:layer` binds shapes to layers with `@draw:display` (`always`, `screen`, `printer`, `none`, suppressing hidden/printer-only layers on screen) and `@draw:protected`. Integer `@draw:z-index` sorts paint layers back-to-front (document order breaks ties), orthogonal to layer protection.
- **Speaker notes (`presentation:notes`):** child of `draw:page` (`@style:page-layout-name`, `@draw:style-name`) pairing a `draw:page-thumbnail` (`@draw:page-number`, `@presentation:class="page"`) with a note `draw:frame[@presentation:class="notes"]`, inheriting defaults from `style:master-page/presentation:notes`. Keep speaker notes off the main slide stage.

## Viewer checklist

- Resolve `draw:page -> style:master-page -> style:page-layout` for slide dimensions and the 3-step `drawing-page` cascade for backgrounds and master visibility flags.
- Exclude `presentation:notes` and unpopulated `presentation:placeholder="true"` text from main slide rendering, and filter hidden `draw:layer-set` layers.
- Sort shapes by integer `@draw:z-index` with document order as tie-breaker.
