---
id: "odf/presentation-comments-shows"
title: "ODF Impress Annotations, Custom Slide Shows, and Show Settings"
format: "ODF Impress"
elements: ["office:annotation","dc:creator","presentation:settings","presentation:show","draw:page","presentation:animations"]
facts: ["odf.impress.annotations","odf.impress.annotationAuthor","odf.impress.customShows","odf.impress.showSettings","odf.impress.showPause","odf.impress.annotationGeometryAndMeta","odf.impress.customShowPlaylistRules","odf.impress.settingsDefaultsAndMouse","odf.impress.startPagePrecedence","odf.impress.navOrderVsZIndex","odf.impress.showHideShapeEffects","odf.impressCommentsShows.viewer"]
tests: ["corpus/odp/p07-comments-customshow.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Impress Annotations, Custom Slide Shows, and Show Settings

**What a viewer does with it:** extract inline metadata, geometry, and `text:p`/`text:list` bodies from `draw:page/office:annotation`, resolve unique named `presentation:show` playlists against `draw:page/@draw:name`, honor `presentation:settings` defaults and start-page precedence, and keep `@draw:nav-order` focus traversal distinct from `draw:z-index` paint order.

## Inline slide annotations, geometry, and navigation order

ODF embeds each comment directly as a `draw:page/office:annotation` child with inline `dc:creator` (no central author registry), ISO 8601 `dc:date`, `meta:date-string`, `text:p`/`text:list` body content, and physical CSS/ODF position attributes (`svg:x`, `svg:y`, `svg:width`, `svg:height`, `draw:caption-point-x`, `draw:caption-point-y`, `office:display`) measured from the slide top-left corner.

On `draw:page`, optional `@draw:nav-order` (`IDREFS`) lists top-level shapes (treating `draw:g` groups atomically) in keyboard and assistive-technology Tab focus order; this order is strictly orthogonal to visual paint order, which follows `draw:z-index` (or XML document order when omitted). Legacy slide-show build actions (`presentation:show-shape`, `presentation:show-text`, `presentation:hide-shape`, `presentation:hide-text` targeting `@draw:shape-id` inside `draw:page/presentation:animations`) coexist with ODF 1.2–1.4 SMIL `anim:par` and `anim:set` visibility transitions.

## Custom shows and playback settings

`office:presentation/presentation:settings` declares playback defaults:

- Booleans: `presentation:full-screen="true"` (`false` parallels OOXML `p:browse` windowed mode), `presentation:endless="false"`, `presentation:force-manual="false"`, `presentation:mouse-visible="true"`, `presentation:mouse-as-pen="false"`, `presentation:stay-on-top="false"`, `presentation:start-with-navigator="false"`, `presentation:show-end-of-presentation-slide="true"`
- Enums: `presentation:animations` (`enabled` default, `disabled`) and `presentation:transition-on-click` (`enabled` default, `disabled`)
- Pause and selectors: `@presentation:pause` (`xsd:duration`, e.g. `'PT0S'` or `'PT10S'`, governing inter-loop restart pause when `endless="true"`), `@presentation:start-page` (linear starting `draw:page/@draw:name`), and `@presentation:show`

Child `presentation:show` elements each require a unique `@presentation:name` and `@presentation:pages` (comma-separated `draw:page/@draw:name` tokens supporting subsets, reordering, and repeats while dropping missing page names). When `presentation:settings/@presentation:show` selects a named custom show, its `@presentation:pages` sequence governs playlist order ahead of `@presentation:start-page`.

## Viewer checklist

- Collect inline `dc:creator` and `text:p` bodies from direct `office:annotation` children of each `draw:page`.
- Split `presentation:show/@presentation:pages` on commas and match against `draw:page/@draw:name`, dropping unknown names while keeping order.
- Honor `presentation:settings/@presentation:show` for the active custom show and `@presentation:endless` for looping.
