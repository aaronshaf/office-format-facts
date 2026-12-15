---
id: "odf/presentation-masters-anim-views"
title: "ODF Impress master visibility, notes/handouts, accessibility, SMIL motion, and events"
format: "ODF Impress (ODP)"
elements: ["presentation:background-visible","presentation:background-objects-visible","presentation:notes","style:handout-master","draw:page-thumbnail","svg:title","svg:desc","draw:nav-order","presentation:event-listener","anim:animateMotion","anim:animateColor","anim:animateTransform","anim:iterate","presentation:sound","presentation:dim"]
facts: ["odf.impress.masterBgVisibilityFlags","odf.impress.notesAndHandoutThumbnails","odf.impress.settingsViewAndGrid","odf.impress.shapeAccessibilityAndNavOrder","odf.impress.eventListenerActions","odf.impress.animMotionPath","odf.impress.animColorAndTransform","odf.impress.animIterateParagraphs","odf.impress.pageBackgroundCascade","odf.impress.presentationSound","odf.impress.presentationDim","odf.impress.showHideAndGroupId","odf.impress.masterFieldPlaceholders","odf.impress.autoStyleMasterInheritanceScope","odf.impress.masterLayoutPlaceholdersAndStyleScope","odf.impressMastersAnim.viewer"]
tests: ["corpus/odp/p01-title-body-slide.odp", "corpus/odp/p02-notes-zorder.odp", "corpus/odp/p04-theme-colors-gradients.odp", "corpus/odp/p05-transitions-size-links.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Impress master visibility, notes/handouts, accessibility, SMIL motion, and events

**What a viewer does with it:** honor `presentation:background-visible` and `presentation:background-objects-visible`, resolve page → master-page background cascades, render `presentation:notes` with `draw:page-thumbnail`, follow `draw:nav-order` and `svg:title`/`svg:desc`, and interpret SMIL `anim:animateMotion`/`anim:iterate` and `presentation:event-listener` navigation verbs.

## Master visibility, backgrounds, notes, and accessibility

- **Visibility, backgrounds, placeholders & style scope**: `presentation:background-visible` hides master fills and `presentation:background-objects-visible` hides master decorative shapes; background fills cascade page style → master-page style → white. Master-page shapes with `presentation:class` in `{title, outline, subtitle, notes, page, handout}` are layout-only templates and are never painted on slides, while frames in `{header, footer, date-time, page-number}` are field placeholders whose literal template text (such as `<number>`) is never painted verbatim—slides substitute their active header/footer/date-time declarations or slide number (styled with `graphic` `default-style` as baseline). Master-page automatic styles resolve in `styles.xml`, whereas slide automatic presentation styles in `content.xml` inherit named master styles from `office:styles` in `styles.xml`.
- **Notes, handouts & views**: `presentation:notes` pairs a `draw:page-thumbnail` with a speaker-notes frame; `style:handout-master` defines handout layout; `settings.xml` (`ooo:view-settings`) records `PageKind` (0 slide, 1 notes, 2 handout), grid, and snap lines.
- **Accessibility**: shapes carry `svg:title` and `svg:desc`, and `draw:page/@draw:nav-order` overrides paint order for keyboard focus traversal.

## Interactive events and SMIL animation primitives

- **Events**: `presentation:event-listener` supports page navigation (`previous-page`, `next-page`, `first-page`, `last-page`, `stop`, `sound`) while `execute`/`verb` should be blocked in sandboxed viewers.
- **SMIL motion, color, transforms & builds**: `anim:animateMotion` uses normalized `[0..1]` `svg:path` coordinates; `anim:animateColor` interpolates `rgb`/`hsl`; `anim:animateTransform` handles `translate`/`scale`/`rotate`/`skewX`/`skewY`; `anim:iterate` steps `by-paragraph`, `by-word`, or `by-letter`; `presentation:dim` and `presentation:sound` control post-step dimming and audio.

## Viewer checklist

- Honor `presentation:background-visible` and `presentation:background-objects-visible` on every `draw:page` style.
- Traverse shapes in `draw:nav-order` when present and expose `svg:title` and `svg:desc` to screen readers.
- Support safe `presentation:event-listener` page jumps while blocking `execute`/`verb` actions.
- Scale `anim:animateMotion` `svg:path` coordinates by the page width and height.
