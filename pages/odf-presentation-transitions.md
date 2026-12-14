---
id: "odf/presentation-transitions"
title: "ODF Presentation Page Sizes, SMIL Transitions, Animations, and Navigation"
format: "ODF Presentation (ODP)"
elements: ["style:page-layout-properties","style:drawing-page-properties/@smil:type","anim:par","presentation:node-type","presentation:event-listener"]
facts: ["odf.pres.pageDimensions","odf.pres.transitionAttrs","odf.pres.smilAnim","odf.pres.clickGroups","odf.pres.eventJump","odf.presTransitions.viewer"]
tests: ["corpus/odp/p05-transitions-size-links.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Presentation Sizes, Transitions, SMIL Nodes, and Navigation

**What a viewer does with it:** convert master page-layout lengths into EMUs, extract `@smil:type` transitions from `drawing-page` automatic styles, partition `anim:par` timelines at `@presentation:node-type="on-click"`, and resolve internal page jumps.

## Master canvas geometry and transitions

Page layout properties declare deck width and height (e.g. `33.866667cm` by `19.05cm` for `16:9`). Each `draw:page` references an automatic `drawing-page` style carrying `@smil:type` (such as `fade`) and `@presentation:transition-speed`.

## Animation groups and slide jumps

Interactive timelines rely on `anim:par` / `anim:seq` containers tagged with `on-click`, `with-previous`, or `after-previous`. Page navigation targets named anchors via `draw:a` or `presentation:event-listener`.

- Resolve `@draw:style-name` on each `draw:page` to recover entry transitions cleanly.
- Normalize `@fo:page-width` / `@fo:page-height` to integer EMUs for cross-format sizing parity.
