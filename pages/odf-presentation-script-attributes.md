---
id: "odf/presentation-script-attributes"
title: "ODF presentation and script attributes (ODF 1.4 Part 3 §19.391–§19.435)"
format: "ODF 1.4 Schema"
elements: ["presentation:settings","presentation:show","presentation:event-listener","draw:frame","draw:page","anim:par","script:event-listener"]
facts: ["odf.presentationScriptAttributes.hostMap","odf.presentationScriptAttributes.slideshowSettings","odf.presentationScriptAttributes.customShowsAndPageBindings","odf.presentationScriptAttributes.shapeClassesAndPlaceholders","odf.presentationScriptAttributes.presentationStyleAndClassNames","odf.presentationScriptAttributes.eventListenerActions","odf.presentationScriptAttributes.legacyEffectsAndDeprecated","odf.presentationScriptAttributes.animationNodeMetadata","odf.presentationScriptAttributes.scriptEventAndMacroAttributes","odf.presentationScriptAttributes.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF presentation and script attributes (presentation:action–script:macro-name)

**What a viewer does with it:** separate `presentation:` and `script:` attributes by host element. `presentation:settings` configures deck-wide playback, `presentation:show` selects custom slide sequences, drawing shapes carry placeholder roles and presentation style chains, `presentation:event-listener` triggers actions or sounds, `anim:*` nodes carry authoring/UI metadata, and `script:*` attributes bind DOM-style events and script macros.

## Concepts

Part 3 §19.391–§19.435 covers presentation playback settings, custom shows, master/slide bindings, placeholder classification, legacy effect triggers, animation node metadata, and script event bindings.

## Host routing

- **Slideshow settings** — `presentation:animations`, `endless`, `force-manual`, `full-screen`, `mouse-as-pen`, `mouse-visible`, `pause`, `show`, `show-end-of-presentation-slide`, `show-logo`, `start-page`, `start-with-navigator`, `stay-on-top`, and `transition-on-click` on `presentation:settings`.
- **Custom shows & declarations** — `presentation:name` on `presentation:show` and header/footer/date-time declarations; `presentation:pages` on `presentation:show`; `presentation:source` on `presentation:date-time-decl`; `presentation:presentation-page-layout-name` and `use-*-name` on page/notes/handout hosts.
- **Shapes & placeholders** — `presentation:class`, `placeholder`, and `user-transformed` on `draw:frame` and `draw:page-thumbnail`; `presentation:object` on `presentation:placeholder`; `presentation:style-name` and `presentation:class-names` on 22 drawing/3D shape elements and `office:annotation`.
- **Events & legacy effects** — `presentation:action` and `verb` on `presentation:event-listener`; `play-full` on `presentation:sound`; `effect`, `direction`, `speed`, `start-scale`, `delay`, and `path-id` on event listeners and legacy show/hide elements (`speed` also on `presentation:play`).
- **Animation metadata** — `presentation:group-id`, `master-element`, `node-type`, `preset-class`, `preset-id`, and `preset-sub-type` on `anim:audio`, `anim:command`, `anim:iterate`, `anim:par`, and `anim:seq`.
- **Scripting** — `script:event-name` on `presentation:event-listener` and `script:event-listener`; `script:language` on `office:script`, `script:event-listener`, and `text:script`; `script:macro-name` on `script:event-listener`.

## Slideshow settings and custom shows

| Setting | Default | Role |
| --- | --- | --- |
| `presentation:animations` | `enabled` | Enable/disable animations in embedded or linked images |
| `presentation:endless` | `false` | Repeat deck continuously |
| `presentation:pause` | none (`P0s` skips) | Duration of pause screen before endless restart |
| `presentation:show-logo` | `false` | Show implementation logo on pause screen |
| `presentation:force-manual` | `false` | Force `presentation:transition-type` to `manual` |
| `presentation:transition-on-click` | `enabled` | Allow clicks to advance slide transitions |
| `presentation:full-screen` | `true` | Full-screen vs windowed display |
| `presentation:stay-on-top` | `false` | Keep slideshow window above other windows |
| `presentation:start-with-navigator` | `false` | Open navigator window on start |
| `presentation:mouse-visible` | `true` | Pointer visibility during playback |
| `presentation:mouse-as-pen` | `false` | Render pointer as drawing pen |
| `presentation:show-end-of-presentation-slide` | `true` | Show implementation-defined closing slide |

`presentation:start-page` overrides `presentation:show` when both appear on `presentation:settings`. A `presentation:show` element orders slides via comma-separated `draw:name` tokens in `presentation:pages` (repeats allowed). `presentation:date-time-decl` uses `presentation:source` (`fixed` or `current-date`), and `draw:page`, `presentation:notes`, and `style:handout-master` attach declarations via `presentation:use-date-time-name`, `presentation:use-footer-name`, and `presentation:use-header-name`.

## Shape roles, placeholders, and style cascades

`presentation:class` (on `draw:frame` and `draw:page-thumbnail`) and `presentation:object` (on `presentation:placeholder`) share 16 tokens: `chart`, `graphic`, `handout`, `notes`, `object`, `orgchart`, `outline`, `page`, `subtitle`, `table`, `text`, `title`, plus the four master-page-only classes `date-time`, `footer`, `header`, and `page-number`. `presentation:placeholder` (default `false`) distinguishes prompt boxes from populated objects; `presentation:user-transformed` marks whether explicit shape geometry overrides master-page geometry.

`presentation:style-name` references a single `presentation`-family style, while `presentation:class-names` provides a whitespace-separated list applied in order. When both are present, `presentation:style-name` applies before `presentation:class-names`.

## Event listeners, legacy effects, and animation metadata

`presentation:action` on `presentation:event-listener` selects `none`, `previous-page`, `next-page`, `first-page`, `last-page`, `last-visited-page`, `hide`, `stop`, `execute` (with `xlink:href`), `show` (with `xlink:href`), `verb` (with non-negative integer `presentation:verb`), `fade-out`, or `sound` (with child `presentation:sound` and boolean `presentation:play-full`).

Legacy effect attributes support 17 `presentation:effect` values (default `none`; `laser` for text only, `move-short` clipped to final bounds), 28 `presentation:direction` values (default `none`), `presentation:speed` (`slow`, `medium` default, `fast`), and `presentation:start-scale` (default `100%`). `presentation:delay` (duration) and `presentation:path-id` (`draw:shape-id` guide polygon hidden during playback) are deprecated.

On `anim:audio`, `anim:command`, `anim:iterate`, `anim:par`, and `anim:seq`, `presentation:node-type` (default `default`: `on-click`, `with-previous`, `after-previous`, `timing-root`, `main-sequence`, `interactive-sequence`) and `presentation:preset-class` (default `custom`: `entrance`, `exit`, `emphasis`, `motion-path`, `ole-action`, `media-call`) capture authoring intent alongside `preset-id`, `preset-sub-type`, `group-id`, and `master-element` (`IDREF`).

## Script event and macro attributes

`script:event-name` and `script:language` recommend namespace-prefixed values (`prefix:localName`). For standard DOM Level 2 events (`dom:change`, `dom:DOMFocusIn`, `dom:DOMFocusOut`, `dom:mousedown`, `dom:mousemove`, `dom:mouseover`, `dom:mouseup`, `dom:mouseout`, `dom:reset`, `dom:submit`), producers use the XML Events namespace. `script:macro-name` on `script:event-listener` passes a macro identifier interpreted by the declared `script:language`.

## Viewer checklist

- Apply `presentation:settings` defaults and let `presentation:start-page` override `presentation:show`.
- Resolve `presentation:pages` tokens and `use-*-name` bindings against named slides and declarations.
- Restrict `header`/`footer`/`date-time`/`page-number` classes to master pages and apply `presentation:style-name` before `presentation:class-names`.
- Gate `execute`, `show`, `verb`, and script macro execution on trust policy, and keep `presentation:path-id` polygons hidden.
- Resolve `script:event-name` and `script:language` prefixes via in-scope XML namespaces.
