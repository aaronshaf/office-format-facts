---
id: "pml/oi29500-timing-nodes"
title: "PresentationML timing nodes and ST_TL* types: MS-OI29500 notes (Part 1 §19.5–§19.7)"
format: "Office Open XML PresentationML (timing tree, targets, templates, wheel, and ST_TL simple types)"
elements: ["cond","cTn","endSync","excl","from","graphicEl","hsl","inkTgt","iterate","nextCondLst","oleChartEl","prevCondLst","pRg","progress","rCtr","rgb","seq","set","sldTgt","spTgt","subSp","subTnLst","tmpl","tmplLst","tnLst","to","video","wheel","ST_PhotoAlbumFrameShape","ST_TLAnimateEffectTransition","ST_TLAnimateMotionBehaviorOrigin","ST_TLBehaviorAdditiveType","ST_TLBehaviorTransformType","ST_TLTime","ST_TLTimeNodeFillType","ST_TLTimeNodeMasterRelation","ST_TLTimeNodeRestartType","ST_TLTriggerEvent","ST_ViewType"]
facts: ["pml.oi29500TimingNodes.condDelayAndEventChildren","pml.oi29500TimingNodes.cTnPresetDurRepeatRestart","pml.oi29500TimingNodes.cTnDisplayGrpIdAfterEffect","pml.oi29500TimingNodes.cTnFiltersAndSync","pml.oi29500TimingNodes.fromToSchemeClrBan","pml.oi29500TimingNodes.fromXyPercentRange","pml.oi29500TimingNodes.graphicElSameSlideAndKind","pml.oi29500TimingNodes.hslNegativeChannels","pml.oi29500TimingNodes.inkTgtInkShapeRewrite","pml.oi29500TimingNodes.iterateDirection","pml.oi29500TimingNodes.nextAndPrevCondLstAny","pml.oi29500TimingNodes.oleChartElOrderAndLegend","pml.oi29500TimingNodes.pRgSingleParagraph","pml.oi29500TimingNodes.progressFloatOnly","pml.oi29500TimingNodes.rCtrSlidePercent","pml.oi29500TimingNodes.rgbNegativeChannels","pml.oi29500TimingNodes.seqSetExclPlacement","pml.oi29500TimingNodes.sldTgtTriggerEvents","pml.oi29500TimingNodes.spTgtHostsAndChildren","pml.oi29500TimingNodes.subSpLegacyDiagram","pml.oi29500TimingNodes.subTnLstDepthFive","pml.oi29500TimingNodes.tmplUniqueLvlAndHost","pml.oi29500TimingNodes.tnLstSingleChildAndDepthFive","pml.oi29500TimingNodes.toXyPercentRange","pml.oi29500TimingNodes.toStrValForms","pml.oi29500TimingNodes.wheelSpokesSnap","pml.oi29500TimingNodes.photoAlbumFrameDualMeaning","pml.oi29500TimingNodes.timingSimpleTypes"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# PresentationML timing nodes and simple types

**What a viewer does with it:** walk the slide timing tree the way Office does. Default common time-node flags, resolve shape and media targets, honour sub-time-node placement, parse to/from strings, and apply the ST_TL fill, trigger, and view-type readings that differ from the base text.

## Conditions and common time nodes

cond/@delay defaults to 0. When evt is none, rtn, tgtEl, and tn are unsupported; for any other evt the child names the event target. endSync follows the same two rules.

On cTn, presetID 0 is the custom preset, dur defaults to 0, restart defaults to always (meaning the node *may* restart after it finishes), and a repeatCount below 1000 stops the node from completing. display defaults to true and controls editor visibility, not hidden/shown runtime state. grpId must match a child of bldLst. afterEffect defaults to false and marks this node as an after-effect. nodePh defaults to false. tmFilter is semicolon-separated (local 0..1, warped) pairs. Triggered sequences require evtFilter cancelBubble. syncBehavior is ignored.

## From, to, colour deltas, and progress

schemeClr under from or to must not be dk1, lt1, dk2, lt2, accent3–accent6, or phClr. from/@x and from/@y (and the matching to pair) are slide fractions under animMotion (−2147483625..2147483625) and object-size fractions under animScale (0..2147483625). Magnitudes past 16384000 lose precision. rCtr/@x and rCtr/@y are slide fractions.

A negative hsl/@s or hsl/@l reverses interpolation direction. A negative rgb channel subtracts from that channel. progress accepts only fltVal in [0, 1]; bool, colour, int, and string children are invalid.

to/strVal, keyed by attrName, uses Office presets for visibility, font, fill, stroke, shadow, skew, and extrusion. Otherwise it may be a parenthesized tav formula, a real in decimal / 0x / 0o / 0b (optional exponent, optional % for colour), or rgb/hsl/# hex. Short #rgb expands by inserting a zero after each nibble (#r0g0b0), not by doubling digits.

## Targets

graphicEl must name a same-slide graphic of the same kind as its child. inkTgt/@spid must be an ink shape; on read Office turns that shape into a contentPart and rewrites the target as spTgt. spTgt/@spid is a cxnSp, graphicFrame, grpSp, pic, or sp on the current slide; graphicEl, oleChartEl, and subSp pick internals of a frame, while txtEl picks text inside an sp. subSp is only for a legacy-diagram parent, and the named shape must exist on that diagram and on the slide. sldTgt is used only under a cond whose evt is onPrev, onNext, or onStopAudio.

iterate/@backwards chooses first-to-last versus last-to-first over the target, not a walk to the previous time node. pRg selects exactly one paragraph: st equals end, and that index is below the paragraph count.

## Sequences, lists, and chart builds

nextCondLst and prevCondLst fire on any one matching condition (OR, not AND). oleChartEl with type gridLegend needs lvl 0, and siblings must be consecutive increasing lvls under one par or the animation will not run.

tnLst holds a single child. Behaviours, audio, video, cmd, seq, set, and excl are not legal direct children; nest them deeper. A node at depth 5 must be a behaviour with a tgtEl, or have a first behaviour child that has one. seq, set, excl, and video inherit that placement rule. set still needs at least one attrName (first wins).

subTnLst appears only at depth 5, on a seq child of a par root. Every nested anim*, set, audio, or video must name sndTgt or spTgt (media shapes for audio/video), and each nested excl/par/seq needs at least one of those behaviours with a target on the first child.

tmpl/@lvl is unique inside one tmplLst. tmplLst is used only for a ph on a sldLayout or sldMaster.

## Wheel, photo frames, and simple types

wheel/@spokes snaps anything other than 1, 2, 3, 4, or 8 to the nearest of those. ST_PhotoAlbumFrameShape frameStyle1–7 take their legacy photo-mask reading when the deck has a blip-filled shape with isPhoto true; otherwise they take the ordinary reading.

none on ST_TLAnimateEffectTransition is in. layout origin is the object centre; parent origin is the slide's top-left. base, mult, and none additive tokens are unsupported. pt on the transform type is a property transform. ST_TLTime is interpreted by the parent. Fill transition and remove restore original values after inactivity; freeze keeps the end values while the parent runs or holds, or until a seq/excl sibling starts; hold keeps the end values while the parent runs or holds. lastClick master relation is unsupported; playback behaviour applies only inside subTnLst; sameClick starts with the master; nextClick starts with the next group. Restart says when a node may restart. begin/end fire on the named time node; onBegin/onEnd/onNext/onPrev fire on the named target; onStopAudio fires from a cmd. outlineView is ordinary slide view in Office.

## Viewer checklist

- Default cond delay to 0 and cTn dur to 0, restart to always, display to true, afterEffect and nodePh to false.
- Treat next/prev condition lists as OR; require evtFilter cancelBubble on triggered sequences.
- Ban the listed scheme colours on from/to; read x/y as slide or object fractions with the stated bounds.
- Resolve spTgt, graphicEl, inkTgt, subSp, and sldTgt against the current slide and the allowed hosts.
- Parse tnLst as one container child; put behaviours at depth 5 with a tgtEl; restrict subTnLst to the depth-5 seq under a par.
- Snap wheel spokes to 1, 2, 3, 4, or 8; pick legacy vs ordinary photo-frame meanings from isPhoto.
- Apply the Office fill, master-relation, trigger, additive, origin, and outlineView readings.
