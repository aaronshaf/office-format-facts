---
id: "pml/pptx-slideshow-structure-example"
title: "Slide show laser and media events structure example (MS-PPTX §3.4)"
format: "OOXML PresentationML (MS-PPTX)"
elements: ["sld","cSld","spTree","pic","sp","extLst","ext","laserTraceLst","tracePtLst","tracePt","showEvtLst","triggerEvt","playEvt","pauseEvt","seekEvt","resumeEvt","stopEvt"]
facts: ["pml.pptxShowEx.chapterRole","pml.pptxShowEx.slideHost","pml.pptxShowEx.elidedSections","pml.pptxShowEx.mediaPictureAnchor","pml.pptxShowEx.rectangleTrigger","pml.pptxShowEx.laserExtShell","pml.pptxShowEx.showEvtExtShell","pml.pptxShowEx.traceSegments","pml.pptxShowEx.tracePointFields","pml.pptxShowEx.laserHideSentinel","pml.pptxShowEx.firstTraceTimeline","pml.pptxShowEx.secondTraceTimeline","pml.pptxShowEx.showEvtOrdering","pml.pptxShowEx.triggerEvt","pml.pptxShowEx.playEvt","pml.pptxShowEx.pauseEvt","pml.pptxShowEx.seekEvt","pml.pptxShowEx.resumeAndStop","pml.pptxShowEx.clauseTwoAnchors","pml.pptxShowEx.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Slide show laser traces and timed events

**What a viewer does with it:** index shapes by **cNvPr** **id**, replay laser **tracePt** sequences with hide sentinels, and schedule media **showEvt** children against the slideshow clock.

Clause **3.4** pairs a §3.2-style video **pic** with **laserTraceLst** and **showEvtLst** on slide **extLst**.

## Shape anchors

`pml.pptxShowEx.mediaPictureAnchor`: **objId** **4** targets the video **pic** from §3.2.

`pml.pptxShowEx.rectangleTrigger`: **objId** **6** targets **Rectangle 5** for **onClick** **triggerEvt**.

## Laser traces

`pml.pptxShowEx.laserExtShell`: dedicated **ext** URI for **laserTraceLst**.

`pml.pptxShowEx.traceSegments`: two **tracePtLst** strokes per sample.

`pml.pptxShowEx.tracePointFields`: **t**, **x**, **y** in milliseconds and EMUs.

`pml.pptxShowEx.laserHideSentinel`: **x** and **y** zero ends a stroke.

## Show events

`pml.pptxShowEx.showEvtExtShell`: separate **ext** URI for **showEvtLst**.

`pml.pptxShowEx.showEvtOrdering`: trigger, play, pause, seek, resume, stop in document order.

`pml.pptxShowEx.triggerEvt`, `pml.pptxShowEx.playEvt`, `pml.pptxShowEx.pauseEvt`, `pml.pptxShowEx.seekEvt`, `pml.pptxShowEx.resumeAndStop`: timed media script on **objId** **4**.

## Integration

`pml.pptxShowEx.clauseTwoAnchors`: clause **2** **laserTraceLst** and **showEvtLst** semantics.

`pml.pptxShowEx.viewerChecklist`: minimal replay pipeline.