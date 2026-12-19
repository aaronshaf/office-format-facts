---
id: "pml/oi29500-animation-behaviors"
title: "PresentationML animation behaviours: MS-OI29500 notes (Part 1 §19.5 anim–cMediaNode)"
format: "Office Open XML PresentationML (animation behaviours, attribute names, media, and build lists)"
elements: ["anim","animClr","animEffect","animMotion","animRot","animScale","attrName","audio","bldDgm","bldGraphic","bldOleChart","bldP","bldSub","by","cBhvr","charRg","cmd","cMediaNode"]
facts: ["pml.oi29500AnimationBehaviors.animToNotPercentage","pml.oi29500AnimationBehaviors.animCalcModeAndValueTypeDefaults","pml.oi29500AnimationBehaviors.animFromByToStringForms","pml.oi29500AnimationBehaviors.animFromByToCombinations","pml.oi29500AnimationBehaviors.animAttrNameLstAndGrpId","pml.oi29500AnimationBehaviors.animClrSpaceTargetsAndRange","pml.oi29500AnimationBehaviors.animEffectNotTnLstChild","pml.oi29500AnimationBehaviors.animMotionDefaults","pml.oi29500AnimationBehaviors.animMotionPathGrammar","pml.oi29500AnimationBehaviors.animMotionPtsTypesAndAttrNames","pml.oi29500AnimationBehaviors.animRotAttrAndRange","pml.oi29500AnimationBehaviors.animScaleAttrAndRange","pml.oi29500AnimationBehaviors.attrNameOfficeExtras","pml.oi29500AnimationBehaviors.audioNarrationTarget","pml.oi29500AnimationBehaviors.bldDgmOleDiagram","pml.oi29500AnimationBehaviors.bldGraphicChartOrDiagram","pml.oi29500AnimationBehaviors.bldOleChartShape","pml.oi29500AnimationBehaviors.bldPParagraphBuild","pml.oi29500AnimationBehaviors.bldSubMatchesParent","pml.oi29500AnimationBehaviors.byPercentByParent","pml.oi29500AnimationBehaviors.cBhvrPointStringsAndDefaults","pml.oi29500AnimationBehaviors.cBhvrRuntimeContext","pml.oi29500AnimationBehaviors.charRgBounds","pml.oi29500AnimationBehaviors.cmdTypeDefault","pml.oi29500AnimationBehaviors.cMediaNodeMediaTarget"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# PresentationML animation behaviours

**What a viewer does with it:** play Office-style property, colour, motion, rotation, and scale animations. Honour the from/by/to pairings Office actually accepts, tokenize motion paths, resolve extra attrName tokens, and bind audio, commands, and build lists to real shapes on the slide.

## Generic animate

The to value on anim is not a percentage. Missing calcmode interpolates linearly; missing valueType is numeric. from, by, and to each accept a preset name, a colour-plus-number string, or free text.

Only four range pairings are legal: from with to (same type), from with by (same type, to absent), to alone, or by alone. Any other mix is invalid. When from is missing, numeric properties start at 0.0, colours at HSL zeros, and strings empty. by is unused whenever to is also present.

attrNameLst on anim needs at least one attrName, and only the first name is animated. grpId must name a group that already lives in the timing tree.

## Colour, effect, motion, rotation, and scale

animClr defaults clrSpc to rgb. The property list may name style.color, fillcolor, or stroke.color; extra names after the first are ignored. from is the start (black if omitted), to is the end, and by is a delta added to the start. Either by or to is required; if both appear, by loses.

animEffect is not a legal direct child of tnLst; nest it under a container node.

animMotion defaults origin to parent, pathEditMode to relative, and rAng to 0. The path string is action letters plus coordinates: M teleports, L takes a straight segment, C takes a cubic through three points, Z returns to the start, E stops (and is implied at end-of-string). Uppercase is absolute slide points; lowercase is relative offsets. 1,1 is the far corner (absolute) or one full slide (relative). Fractions between 0 and 1 need a leading 0 before the decimal or Office drops the point. Formulas sit in parentheses (nesting up to 255) using the tav formula language. A command with the wrong point count discards the whole path. A blank path is a timed no-op.

ptsTypes is an editor hint and does not affect playback. Spare characters are dropped; missing characters default to F on a following line and f otherwise. cBhvr may animate at most two names, defaulting empty slots to ppt_x then ppt_y, drawn from ppt_* geometry, style.fontSize, skew/shear, and ScaleX/ScaleY.

animRot may name ppt_r, r, or style.rotation (first only), uses the same four from/by/to pairings, and starts at 0 when from is missing.

animScale needs ScaleX and ScaleY names, ignores zoomContents, starts a to-only scale at (0,0) and a by-only scale at (1,1), and ignores by when to is present.

## Attribute names

Office matches attrName without regard to case and also accepts ppt_x through ppt_r, xshear, yshear, image, ScaleX, ScaleY, r, fillcolor, the 3d.object and 3d.view rotation/scale/translation components, drawProgress, and drawProgressAllAtOnce.

## Audio, commands, and media nodes

isNarration may be true only when the audio node's cMediaNode targets a shape whose nvPr holds wavAudioFile or audioFile. cmd defaults type to call and, like animEffect, must not sit directly under tnLst. A cMediaNode tgtEl is either sndTgt or an spTgt whose shape carries videoFile, wavAudioFile, audioFile, audioCd, or quickTimeFile under nvPr.

## Build lists

bldDgm applies only to OLE diagrams. bldGraphic points at a chart or diagram. bldOleChart points at a shape. bldP points at an sp that actually contains text. In every case grpId must exist in the timing tree, and (spid, grpId) must be unique inside the parent bldLst.

On bldP, advAuto indefinite is 0, autoUpdateAnimBg is ignored, animBg false requires a zero-length charRg, and bldLvl is honoured only when build is p. A bldSub child's kind must match the graphic named by the parent bldGraphic.

## Common behaviour, by, and character ranges

by/@x and by/@y are slide-size deltas under animMotion and object-size deltas under animScale. On cBhvr, from/by/to are two-component points: two reals or two parenthesized formulas, split by space or comma. additive defaults to base, accumulate to none, xfrmType to pt. rctx is a semicolon list of PPT or IE atoms with optional gte/gt/lte/lt/! prefixes and optional version suffixes.

charRg requires end greater than st and no larger than the animated text.

## Viewer checklist

- Accept only the four from/by/to pairings on anim, animRot, and animScale; fill in 0 / HSL zeros / empty (or (0,0)/(1,1) for scale) when from is missing.
- Animate only the first attrName (two for motion, ScaleX+ScaleY for scale) and resolve grpId against the timing tree.
- Tokenize animMotion/@path as M/L/C/Z/E, require a leading 0 on fractions, and drop a path with the wrong arity.
- Restrict animClr names to style.color, fillcolor, and stroke.color; start from black when from is omitted.
- Treat isNarration and cMediaNode targets as sound/media shapes only.
- Keep build-list (spid, grpId) pairs unique and typed to OLE diagram, chart/diagram, shape, or text-bearing sp as appropriate.
- Parse cBhvr points as two numbers or formulas; default additive/accumulate/xfrmType; read rctx as PPT/IE atoms.
