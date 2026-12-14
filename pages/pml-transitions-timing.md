---
id: "pml/transitions-timing"
title: "OOXML PresentationML Slide Sizes, Transitions, SMIL Timing, and Slide Jumps"
format: "OOXML PresentationML"
elements: ["p:sldSz","p:transition","p:timing","p:cTn","a:hlinkClick"]
facts: ["pml.slideSize.presets","pml.transition.basic","pml.timing.smilTree","pml.timing.clickGroups","pml.hlinkClick.slideJump","pml.transition.advTm","pml.transition.speedAndP14Dur","pml.transition.catalogAndParams","pml.timing.nodeTypeHierarchy","pml.timing.behaviorPrimitives","pml.timing.triggerConditions","pml.timing.subShapeTextTargets","pml.transitionsTiming.viewer"]
tests: ["corpus/pptx/p05-transitions-size-links.pptx","corpus/pptx/alloy-dangling-slide-jump.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML PresentationML Transitions, SMIL Timing, Sizes, and Slide Jumps

**What a viewer does with it:** size the canvas from `p:sldSz`, read `p:transition` effects (`@spd`, `p14:dur`, `@advClick`, `@advTm`), step through `p:timing` SMIL click groups and target animations without revealing future steps early, and validate `a:hlinkClick` slide jumps against deck slides.

## Slide sizes and transitions (`p:sldSz`, `p:transition`)

`p:sldSz` declares canvas dimensions in EMUs (`16:9` widescreen `12192000 x 6858000`, `4:3` standard `9144000 x 6858000`).

`p:sld/p:transition` holds a single child transition element from 21 standard variants (`p:blinds`, `p:checker`, `p:circle`, `p:comb`, `p:cover`, `p:cut`, `p:diamond`, `p:dissolve`, `p:fade`, `p:newsflash`, `p:plus`, `p:pull`, `p:push`, `p:random`, `p:randomBar`, `p:split`, `p:strips`, `p:wedge`, `p:wheel`, `p:wipe`, `p:zoom`), parameterized by `@thruBlk` (default `false` on `p:fade`/`p:cut`), 4-way `@dir` (`l|u|r|d` on `p:push`/`p:wipe`), 8-way `@dir` (`l|u|r|d|lu|ld|ru|rd` on `p:cover`/`p:pull`), and `@orient` (`horz|vert`) + `@dir` (`in|out`) on `p:split`.

`@spd` takes `slow`, `med`, or `fast` (default `fast`); `@advClick` defaults to `true`; optional `@advTm` sets automatic advance delay in milliseconds. PowerPoint 2010+ wraps `p:transition` in `mc:AlternateContent` with `mc:Choice[@Requires="p14"]` (`http://schemas.microsoft.com/office/powerpoint/2010/main`) supplying millisecond `p14:dur` overriding `@spd`, while `mc:Fallback` keeps legacy `@spd`.

## SMIL timelines, behaviors, triggers, and slide jumps

`p:timing/p:tnLst` nests `p:par` (`@nodeType="tmRoot"`) -> `p:seq` (`@nodeType="mainSeq"`) -> click-step `p:par` -> group `p:par` -> effect `p:par`. `p:cTn/@nodeType` uses `tmRoot`, `mainSeq`, `interactiveSeq`, `clickPar`, `withGroup`, `afterGroup`, `clickEffect`, `withEffect`, or `afterEffect` (advancing click steps interactively while `withEffect`/`afterEffect` follow automatically), alongside `@presetClass` (`entr`, `exit`, `emph`, `path`, `verb`, `mediacall`), `@presetID`, `@presetSubtype`, and `@fill` (`remove`, `freeze`, `hold`, `transition`).

- **Behavior primitives (each embedding `p:cBhvr` with `p:cTn`, `p:tgtEl`, and `p:attrNameLst/p:attrName`):** `p:set` (discrete `p:to`, e.g., `style.visibility="visible"`), `p:anim` (`p:tavLst/p:tav[@tm]` or `@from/@to/@by`), `p:animEffect` (`@filter`, `@transition="in|out|none"`), `p:animMotion` (2D `@path` `M/L/C/Z/E` in normalized slide coordinates), plus `p:animRot` (`1/60000` deg), `p:animScale`, and `p:animClr`.
- **Trigger conditions (`p:stCondLst`, `p:endCondLst`, `p:prevCondLst`, `p:nextCondLst`):** `p:cond/@evt` (`onBegin`, `onEnd`, `begin`, `end`, `onClick`, `onDblClick`, `onMouseOver`, `onMouseOut`, `onNext`, `onPrev`, `onStopAudio`), `@delay` (unsigned ms or `'indefinite'`), and optional target (`p:spTgt[@spid]`, `p:tn[@val]`, `p:rtn`). `mainSeq` binds `onNext` / `onPrev` on `p:nextCondLst` / `p:prevCondLst`.
- **Sub-shape & text targets (`p:tgtEl/p:spTgt[@spid]`):** selects slide shape `cNvPr/@id`, optionally narrowed by `p:txEl` (`0`-based `p:pRg[@st, @end]` or `p:charRg[@st, @end]`), `p:bg`, or `p:subSp[@spid]`. `p:timing/p:bldLst/p:bldP` (`@spid`, `@grpId`, `@build`, `@animBg`) groups paragraph bullet reveals.

Internal slide jumps combine `a:hlinkClick/@action="ppaction://hlinksldjump"` with a `slideN.xml.rels` `@r:id` that must resolve to an existing presentation slide part (`corpus/pptx/alloy-dangling-slide-jump.pptx`).

## Viewer checklist

- Apply `p:sldSz` consistently across the deck and extract `p:transition` kind, `@spd`/`p14:dur`, `@advClick`, and `@advTm`.
- Advance `p:timing` click groups one interactive step at a time without revealing future click-gated elements prematurely.
- Validate `ppaction://hlinksldjump` relationships against existing presentation slides and bound target indices cleanly inside `[0, slideCount)`.
