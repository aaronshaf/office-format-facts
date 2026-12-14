---
id: "odf/presentation-comments-shows"
title: "ODF Impress Annotations, Custom Slide Shows, and Show Settings"
format: "ODF Impress"
elements: ["office:annotation","dc:creator","presentation:settings","presentation:show"]
facts: ["odf.impress.annotations","odf.impress.annotationAuthor","odf.impress.customShows","odf.impress.showSettings","odf.impress.showPause","odf.impressCommentsShows.viewer"]
tests: ["corpus/odp/p07-comments-customshow.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Impress Annotations, Custom Slide Shows, and Show Settings

**What a viewer does with it:** extract inline `dc:creator` and `text:p` bodies from `draw:page/office:annotation` nodes, resolve comma-separated `presentation:show/@presentation:pages` names against `draw:page/@draw:name`, and inspect `presentation:settings` for the active show name, endless loop flag, and restart pause duration.

## Inline slide annotations

ODF stores each slide comment as an `office:annotation` child inside its target `draw:page` with inline `dc:creator`, `dc:date`, and `text:p` content, requiring no deck-level author table.

## Custom shows and playback settings

`office:presentation/presentation:settings` declares show properties (`presentation:endless`, `presentation:full-screen`, `presentation:pause`, `presentation:show`, `presentation:start-page`) and child `presentation:show` entries listing ordered slide subsets by `draw:name`.

- Parse comma-separated `presentation:pages` while skipping unknown page names.
- Match `presentation:settings/@presentation:show` by exact custom show name.
- Normalize inline annotation creator and paragraphs cleanly across slides.
