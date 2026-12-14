---
id: "odf/presentation-transitions"
title: "ODF Presentation Page Sizes, SMIL Transitions, Animations, and Navigation"
format: "ODF Presentation (ODP)"
elements: ["style:page-layout-properties","style:drawing-page-properties/@smil:type","anim:par","presentation:node-type","presentation:event-listener"]
facts: ["odf.pres.pageDimensions","odf.pres.transitionAttrs","odf.pres.smilAnim","odf.pres.clickGroups","odf.pres.eventJump","odf.pres.transitionModeStyleSpeed","odf.pres.smilTransitionFilterAttrs","odf.pres.durationAndAdvanceControls","odf.pres.timeContainersAndNodeTypes","odf.pres.smilLeafAnimationElements","odf.pres.smilBeginDurEndTriggers","odf.presTransitions.viewer"]
tests: ["corpus/odp/p05-transitions-size-links.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Presentation Sizes, Transitions, SMIL Nodes, and Navigation

**What a viewer does with it:** convert master `style:page-layout-properties` lengths into EMUs, read `@smil:type` transitions (ignoring legacy transition attributes when present) plus `presentation:settings` advance rules, partition `anim:par` timelines at `@presentation:node-type="on-click"`, and resolve `draw:a` / `presentation:event-listener` page jumps.

## Page geometry, slide transitions, and advance controls

Master page layouts store deck width and height on `style:page-layout-properties/@fo:page-width` and `@fo:page-height` (e.g., `33.866667cm` by `19.05cm` for `16:9`).

Each `draw:page` references a `drawing-page` automatic style (`style:drawing-page-properties`) carrying:

- **SMIL transitions:** `@smil:type` (`fade`, `barWipe`, `boxWipe`, `fourBoxWipe`, `barnDoorWipe`, `diagonalWipe`, `irisWipe`, `clockWipe`, `pushWipe`, `slideWipe`, `randomBarWipe`, `checkerBoardWipe`, `dissolve`), `@smil:subtype` (`crossfade`, `fadeToColor`, `fadeFromColor`, `fromLeft`, `fromTop`, `horizontal`, `vertical`, `rectangle`, etc.), `@smil:direction` (`forward`, `reverse`), and `#RRGGBB` `@smil:fadeColor` (also used on intra-slide `anim:transitionFilter`). Whenever `@smil:type` is present, consumers ignore legacy `@presentation:transition-style` (`none`, `dissolve`, `random`, `fade-from-*`, `open-vertical`, `clockwise`, etc.) and `@presentation:transition-type` (`manual`, `automatic`, `semi-automatic`).
- **Speed, duration, visibility, and deck settings:** `@presentation:transition-speed` (`slow`, `medium`, `fast`), ISO-8601 `xsd:duration` `@presentation:duration` (e.g., `PT5S` for timed advance), and `@presentation:visibility` (`visible`, `hidden`). Deck-wide `office:presentation/presentation:settings` controls `@presentation:transition-on-click` (`enabled` default | `disabled`), `@presentation:force-manual`, `@presentation:endless`, and `@presentation:pause`.

## SMIL timelines, animation primitives, triggers, and navigation

`draw:page` embeds SMIL time containers: `anim:par` (parallel), `anim:seq` (sequential), and `anim:iterate` (staggered over sub-items via `@anim:iterate-interval` and `@anim:iterate-type`). `@presentation:node-type` partitions steps across `default` (schema default), `on-click`, `with-previous`, `after-previous`, `timing-root`, `main-sequence`, and `interactive-sequence`, while `@presentation:preset-class` tags `custom`, `entrance`, `exit`, `emphasis`, `motion-path`, `ole-action`, or `media-call`.

- **Leaf primitives:** `anim:set` (`@smil:to`), `anim:animate` (`@smil:from`/`@smil:to`/`@smil:by` or `@smil:values`/`@smil:keyTimes`, `@smil:calcMode` in `discrete|linear|paced|spline`), `anim:animateMotion` (`@svg:path`), `anim:animateColor`, `anim:animateTransform` (`@svg:type` in `translate|scale|rotate|skewX|skewY`), `anim:audio` (`@xlink:href`), and `anim:command`, targeting `@smil:targetElement` (`@xml:id`) + `@anim:sub-item` + `@smil:attributeName`.
- **Timing & lifecycle:** `@smil:begin`/`@smil:dur`/`@smil:end` accept clock offsets (`0s`, `250ms`), `indefinite`, `next`, syncbase (`<animXmlId>.begin+0.2s`, `<animXmlId>.end`), and event-base (`<shapeXmlId>.click`); `@smil:fill` takes `remove`, `freeze`, `hold`, `auto`, `default`, `transition`; `@smil:restart` takes `always`, `whenNotActive`, `never`, `default`; plus `@smil:repeatCount`.

Interactive page jumps use `draw:a` links or `presentation:event-listener` (`presentation:action`, `xlink:href`) targeting page fragment anchors.

## Viewer checklist

- Normalize `@fo:page-width` / `@fo:page-height` to integer EMUs for cross-format aspect parity.
- Resolve `@draw:style-name` on each `draw:page` for `@smil:type` transitions (ignoring legacy transition attributes when `@smil:type` is set).
- Partition `anim:par` children cleanly at `presentation:node-type="on-click"` boundaries and honor `presentation:visibility="hidden"`.
