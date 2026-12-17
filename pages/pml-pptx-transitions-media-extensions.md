---
id: "pml/pptx-transitions-media-extensions"
title: "PresentationML 2010–2015 extension transitions, media playback, show events, and presentation properties (MS-PPTX §2.3–§2.6)"
format: "OOXML PresentationML (MS-PPTX)"
elements: ["p:transition","mc:AlternateContent","p14:media","p14:showMediaCtrls","p14:showEvtLst","p14:browseMode","p14:laserClr","p14:laserTraceLst","p14:sectionLst","p14:creationId","p14:modId","p14:nvContentPartPr","p14:bmkTgt","p15:prstTrans","p15:isNarration","p15:chartTrackingRefBased","p16:designElem","p159:morph"]
facts: ["pml.pptxExt.transitionChoiceFallback","pml.pptxExt.transitionCatalog","pml.pptxExt.transitionParams","pml.pptxExt.transitionEnumValues","pml.pptxExt.timeOffsetAndBounce","pml.pptxExt.contentPartBwMode","pml.pptxExt.presetTransitionP15","pml.pptxExt.morphTransition","pml.pptxExt.morphFallback","pml.pptxExt.mediaElement","pml.pptxExt.mediaTrimFadeBookmarks","pml.pptxExt.mediaCtrlsAndNarration","pml.pptxExt.showEventRecords","pml.pptxExt.showImageAndBrowseProps","pml.pptxExt.laserTrace","pml.pptxExt.creationAndModIds","pml.pptxExt.sectionList","pml.pptxExt.chartTrackingAndDesignFlags","pml.pptxExt.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PresentationML 2010–2015 extension transitions, media playback, show events, and presentation properties

**What a viewer does with it:** a slide transition, a media object, a show event, or a presentation setting that uses an element from the 2010, 2012, 2015, or 2015 September namespaces is carried either through an AlternateContent choice with a fallback or through an extension list. Read the namespace branch the reader understands, apply the stated defaults, and use the plain PresentationML form when the branch is not understood.

This page covers the element, attribute, and value definitions of the PowerPoint extensions in the 2010 main namespace (p14), the 2012 main namespace (p15), the 2015 main namespace (p16), and the 2015 September main namespace (p159). Where a parent element carries the extension in an `ext` block, the GUID that selects it is listed in the companion registry page rather than here.

## Transitions and their wrapper

`pml.pptxExt.transitionChoiceFallback` describes the wrapper. Slide, layout, and master transitions are carried in an `AlternateContent` element. Its choice branches hold the 2010 transition children, the 2012 `prstTrans` element, and the 2015 September `morph` element. The fallback branch holds one plain transition element.

`pml.pptxExt.transitionCatalog` gives the nineteen p14 effect elements grouped by base type. Left-right effects are `conveyor`, `ferris`, `flip`, `gallery`, and `switch`. Orientation effects are `doors` and `window`. Side-direction effects are `pan` and `vortex`. Other single-type effects are `warp`, `wheelReverse`, `flash`, `honeycomb`, `flythrough`, `glitter`, `prism`, `reveal`, `ripple`, and `shred`. Dispatch on the element name because several effects share a base type.

`pml.pptxExt.transitionParams` lists each effect's attributes with their defaults. The defaults that matter most for rendering are `dir="in"` with `hasBounce="false"` for `flythrough`, `dir="l"` with `pattern="diamond"` for `glitter`, `dir="l"` with the two boolean flags for `prism`, `thruBlk="false"` with `dir="l"` for `reveal`, `dir="center"` for `ripple`, and `pattern="strip"` with `dir="in"` for `shred`.

`pml.pptxExt.transitionEnumValues` holds the accepted tokens. The left-right type takes `l` or `r`. The center type takes `center`. The corner-and-center type accepts the corner tokens from the base specification plus `center`. The glitter pattern takes `diamond` or `hexagon`, and the shred pattern takes `strip` or `rectangle`.

## Timing units and bounce

`pml.pptxExt.timeOffsetAndBounce` defines the time-offset value used across this page. A value is a decimal with an optional fraction and an optional unit of hours, minutes, seconds, milliseconds, microseconds, or nanoseconds. With no unit, the value is in milliseconds. The `dur` attribute on the transition sets the total run time. `bounceEnd` sets the end bounce share on animation behaviors, and `presetBounceEnd` records a user-interface preset on the time node.

## Preset and morph transitions

`pml.pptxExt.presetTransitionP15` lists the twelve `prst` names that the 2012 preset transition accepts: `fallOver`, `drape`, `curtains`, `wind`, `prestige`, `fracture`, `crush`, `peelOff`, `pageCurlDouble`, `pageCurlSingle`, `airplane`, and `origami`. The `invX` and `invY` flags mirror the horizontal and vertical direction. Both default to false.

`pml.pptxExt.morphTransition` defines the morph element in the 2015 September namespace. Its single required `option` attribute takes `byObject`, `byWord`, or `byChar`, which set the granularity at which objects, words, or characters are matched between slides.

`pml.pptxExt.morphFallback` explains the failure path. A reader that does not know the 2015 September namespace takes the plain transition from the fallback branch in place of the morph.

## Content parts

`pml.pptxExt.contentPartBwMode` covers the `contentPart` element. Its children are `nvContentPartPr`, `xfrm`, and `extLst`, in that order. `nvContentPartPr` requires `cNvPr` and `nvPr`, and it takes an optional `cNvContentPartPr` for ink. The `bwMode` attribute changes only how colors are drawn; the stored color data is unchanged.

## Media

`pml.pptxExt.mediaElement` describes the `media` child, which lives in the `nvPr` extension list. It holds optional `trim`, `fade`, and `bmkLst` children, plus an extension list. The relationship attribute `r:link` takes precedence over `r:embed` when both are present.

`pml.pptxExt.mediaTrimFadeBookmarks` covers the playback window and the bookmark list. `trim` removes time from the start (`st`) and the end (`end`), and `fade` sets a fade-in and fade-out. Each bookmark has a unique name and a time. A `bmkTgt` in an animation target names a shape by `spid` and a bookmark by `bmkName`, and the name must exist in that media's bookmark list.

`pml.pptxExt.mediaCtrlsAndNarration` covers two flags. `showMediaCtrls` is a required boolean on the `showPr` extension list that controls whether media controls appear during a show. `isNarration` is an optional boolean on the `nvPr` extension list that marks a shape as narration; it defaults to false and is absent from PowerPoint 2013 and earlier.

## Show events

`pml.pptxExt.showEventRecords` lists the event records under `showEvtLst`. The list holds zero or more of seven records in any order: `triggerEvt`, `playEvt`, `stopEvt`, `pauseEvt`, `resumeEvt`, `seekEvt`, and `nullEvt`. Every record has a `time` measured on the slide timeline without transition time and an `objId` for its target. `seekEvt` adds a `seek` position, and `nullEvt` is reserved for event kinds added later.

## Presentation and show properties

`pml.pptxExt.showImageAndBrowseProps` covers three settings. `browseMode` takes a `showStatus` boolean, which defaults to true, and sets whether the status bar shows in browse mode. `defaultImageDpi` takes a required `val` in dots per inch, and it applies only when automatic picture compression is on and local-dpi use is off. `discardImageEditData` takes a required boolean that suppresses image edit data and cropped areas.

`pml.pptxExt.laserTrace` covers the laser pointer. `laserClr` sets the dot color in the show properties. `laserTraceLst` on the slide holds trace lists of points, each with a required `t`, `x`, and `y`. The first point of a trace marks where the dot appears, and the last point marks where it disappears.

`pml.pptxExt.creationAndModIds` covers two random identifiers of the same `CT_RandomId` type. `creationId` sits on the common slide data and is generated at creation. `modId` sits on a shape's non-visual properties and is regenerated on each modification. Treat both as opaque.

`pml.pptxExt.sectionList` describes the section list on the presentation. Each `section` has a name, a GUID, and an `sldIdLst` that holds one `sldId` for each slide in that section.

`pml.pptxExt.chartTrackingAndDesignFlags` covers two boolean flags on other hosts. `chartTrackingRefBased` in the 2012 namespace sets whether chart data points and data labels follow their reference or their position in the chart. `designElem` in the 2015 namespace marks a shape as a design element.

## Viewer checklist

`pml.pptxExt.viewerChecklist` gathers the rules above into an ordered check. Read the transition choice before applying any effect. Render the fallback when a namespace is unknown. Apply the attribute defaults, and reject enumeration tokens outside the published sets. Convert all time values through the unit table, with milliseconds as the default, before scheduling. Keep the media, show-event, and narration flags at their stated defaults.
