---
id: "pml/odp-animations-timing"
title: "PresentationML and ODP SMIL Animations, Time Containers, Triggers, and Static-Viewer Visibility"
format: "pptx"
elements: ["p:timing","p:tnLst","p:par","p:seq","p:cTn","p:stCondLst","p:endCondLst","p:set","p:anim","p:animClr","p:animScale","p:animRot","p:animMotion","p:animEffect","p:bldLst","p:bldP","anim:par","anim:seq","anim:iterate","anim:set","anim:animate","anim:animateMotion","anim:transitionFilter"]
facts: ["anim.timing.rootAndTimeContainers","anim.timing.cTnNodeTypes","anim.timing.triggerConditions","anim.timing.setVisibilityToggle","anim.timing.interpolatedAndMotionBehaviors","anim.timing.animEffectFilter","anim.timing.paragraphBuildList","anim.timing.odpSmilContainersAndNodeType","anim.timing.odpSmilLeafBehaviors","anim.timing.repeatAndAutoReverse","anim.timing.staticFinalFrameVisibility","anim.timing.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PresentationML and ODP SMIL Animations, Time Containers, and Triggers

**What a viewer does with it:** walk `p:timing`/`p:tnLst` or ODP `<anim:par>` SMIL containers, separate click-gated `mainSeq` steps from automatic `withEffect`/`afterEffect` groups, scale `0..1` motion paths to slide dimensions, resolve `p:bldP`/`<anim:iterate>` paragraph builds, and ensure static/print views never blank out entrance-animated shapes.

## Time containers, node types, and trigger conditions

In OOXML PresentationML, slide animations sit beneath `p:sld/p:timing/p:tnLst`, rooted at a `p:par` node carrying `p:cTn/@nodeType="tmRoot"`. Parallel `p:par` containers start child tracks simultaneously against the parent clock, whereas sequential `p:seq` containers advance child nodes one after another (governed by `@concurrent`, `@nextAc`, and `@prevAc`).

Every `p:cTn` identifies its scheduling role through `@nodeType` (`clickEffect`, `withEffect`, `afterEffect`, `mainSeq`, `interactiveSeq`, plus structural wrappers `tmRoot`, `clickPar`, `withGroup`, `afterGroup`), effect intent through `@presetClass` (`entr`, `exit`, `emph`, `path`, `verb`, `mediacall`), post-completion behavior via `@fill` (`hold`, `freeze`, `remove`, `transition`), integer `@id`, and `@dur` in milliseconds or `'indefinite'`.

Activation and cancellation use `p:stCondLst` and `p:endCondLst` holding `p:cond` predicates with `@evt` (`onBegin`, `onClick`, `onNext`, `onPrev`, `onEnd`, `begin`, `end`) and `@delay` (milliseconds or `'indefinite'`). An `interactiveSeq` container binds `onClick` with `p:tgtEl/p:spTgt/@spid` so clicking a designated trigger shape launches its own sequence independently of the main click list.

## OOXML animation behaviors and paragraph builds

Each behavior wraps `p:cBhvr` (carrying `p:cTn`, `p:tgtEl`, and `p:attrNameLst/p:attrName`):

- **Visibility toggles (`p:set`):** assigns discrete `p:to/p:strVal` states such as `style.visibility`; entrance presets pair an opening `p:set` to `'visible'` (`@dur="1"`, `@fill="hold"`), while exit presets switch to `'hidden'` once the exit effect finishes.
- **Property interpolation (`p:anim`, `p:animClr`, `p:animScale`, `p:animRot`):** `p:anim` interpolates `p:tavLst/p:tav[@tm]` keyframes or `@from/@to/@by`; `p:animClr` blends `rgb`/`hsl` colors (`cw`/`ccw`); `p:animScale` animates `x`/`y` in `1/1000` percent; `p:animRot` rotates in `1/60000` degree increments.
- **Motion paths (`p:animMotion`):** moves a shape center along `@path` vector segments (`M`, `L`, `C`, `E`, `Z` and relative lowercase variants) expressed in normalized `0..1` slide-width and slide-height coordinates.
- **Shader filters (`p:animEffect`):** applies `@filter` transitions (`fade`, `wipe(right)`, `blinds(horizontal)`, `box(in)`, `dissolve`, `wheel(4)`) paired with `@transition` (`in`, `out`, `none`) and optional `@prLst` progress stops.
- **Paragraph builds (`p:bldLst/p:bldP`):** declares shape build groups (`@spid`, `@grpId`, `@build`, `@bldLvl`, `@animBg`, `@rev`), while targeted behaviors narrow to 0-based paragraph ranges via `p:tgtEl/p:spTgt/p:txEl/p:pRg[@st, @end]`.

## ODP SMIL correspondence and repeat semantics

ODP `<draw:page>` timelines use SMIL elements inside the ODF `anim:` and `smil:` animation namespaces: `<anim:par presentation:node-type="timing-root">` encloses `<anim:seq presentation:node-type="main-sequence">` (or `interactive-sequence`), `<anim:iterate>` (`@anim:iterate-type` `by-paragraph`, `by-word`, or `by-letter` with `@anim:iterate-interval`), and `@presentation:node-type` (`on-click`, `with-previous`, `after-previous`, `default`) alongside `@presentation:preset-class` (`entrance`, `exit`, `emphasis`, `motion-path`, `ole-action`, `media-call`).

Leaf nodes target shapes via `@smil:targetElement` (`xml:id`) and optional `@anim:sub-item`: `<anim:set>`, `<anim:animate>`, `<anim:animateMotion>` (matching `0..1` `svg:path` slide coordinates), `<anim:animateColor>`, `<anim:animateTransform>`, and `<anim:transitionFilter>` (`@smil:type`, `@smil:subtype`, `@smil:mode="in|out"`).

Looping and ping-pong playback align cleanly: OOXML `p:cTn/@repeatCount` (`1/1000` iteration units or `'indefinite'`), `@repeatDur`, and `@autoRev` correspond to ODP decimal/indefinite `@smil:repeatCount` and boolean `@smil:autoReverse` (where reversing doubles per-iteration duration).

## Static-viewer visibility invariant

During interactive playback at `t=0`, targets led by an entrance preset start invisible until triggered, whereas exit-only targets begin visible and vanish when dismissed. Non-interactive slide previews, thumbnails, and PDF/print exports must not execute hide-at-start rules without running the sequence; instead, static renderers paint the resting slide geometry directly or compute settled post-build visibility so entrance elements appear and exit-element handling stays legible.

## Viewer checklist

- Traverse `p:timing/p:tnLst` and ODP `<anim:par>` trees recursively while enforcing parallel vs sequential timing rules.
- Step `clickEffect`/`on-click` nodes one user advance at a time while automatically dispatching `withEffect`/`with-previous` and chaining `afterEffect`/`after-previous`.
- Scale `0..1` motion path points in `p:animMotion` and `<anim:animateMotion>` against resolved slide dimensions.
- Honor `p:txEl/p:pRg` indices and `<anim:iterate>` intervals for bullet-level builds.
- Keep entrance-animated shapes visible in static thumbnails and print renders rather than evaluating `t=0` hidden states alone.
