---
id: "pml/pptx-part-extensions-registry"
title: "PresentationML extension registry by host element, braced ext GUID, and MCE fallback (MS-PPTX §2.2.1–§2.2.20)"
format: "OOXML PresentationML (MS-PPTX)"
elements: ["p:sld","p:sldLayout","p:sldMaster","p:handoutMaster","p:notesMaster","p:presentation","p:presentationPr","p:showPr","p:cSld","p:cmAuthor","p:cm","p:sldId","p:nvPr","p:grpSp","p:spTree","p:contentPart","p:pic","p:timing","p:transition","ext","extLst","AlternateContent","Ignorable","sectionLst","browseMode","laserClr","laserTraceLst","showEvtLst","discardImageEditData","defaultImageDpi","modId","creationId","presenceInfo","threadingInfo","commentRel","sldGuideLst","notesGuideLst","chartTrackingRefBased","webextensionref","media","showMediaCtrls","tracksInfo","isNarration","sectionZm","sldZm","summaryZm","readonlyRecommended","designElem","classification","designPr","designTagLst","a14:m"]
facts: ["pml.pptxExtReg.carriageRules","pml.pptxExtReg.transitionAndAnimationChoices","pml.pptxExtReg.contentPartAndInk","pml.pptxExtReg.mediaAndTracksExt","pml.pptxExtReg.sectionExt","pml.pptxExtReg.slideShowExt","pml.pptxExtReg.imageExt","pml.pptxExtReg.mathExt","pml.pptxExtReg.changeTrackingIdExt","pml.pptxExtReg.commentExt","pml.pptxExtReg.guideExt","pml.pptxExtReg.chartAndOfficeAppExt","pml.pptxExtReg.narrationExt","pml.pptxExtReg.zoomChoices","pml.pptxExtReg.viewModeAndDesignExt","pml.pptxExtReg.classificationAndDesignerExt","pml.pptxExtReg.designerTagsExt","pml.pptxExtReg.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PresentationML extension registry by host element, braced ext GUID, and MCE fallback

**What a viewer does with it:** every PresentationML extension is found by its host element and its braced `uri` GUID, then read by child element name. Some hosts take a whole `AlternateContent` choice and need no GUID at all. A reader that does not know a GUID keeps the ext child and the rest of the host element.

This page is the registry for MS-PPTX §2.2. It lists, for each extension category, the host element, the GUID, the child element, and the namespace label. Namespaces are named by year and purpose, not by their URL. The element and type definitions for these children are on the companion page, `pml/pptx-transitions-media-extensions`.

## Carriage and fallback

`pml.pptxExtReg.carriageRules` states the three carriers. An extension can be reached through an `extLst` child whose `ext` element has a braced `uri`, through an `AlternateContent` branch with a fallback, or through the `Ignorable` attribute. Any unknown `ext` child is kept as-is.

`pml.pptxExtReg.transitionAndAnimationChoices` covers the slide-level transition and timing choices. The `sld`, `sldLayout`, and `sldMaster` elements each carry an `AlternateContent` with no GUID. The transition branch chooses among the 2010 effects, the 2012 preset, and the 2015 September morph, with a plain transition as fallback. The timing branch carries the 2010 timing tree, with the `bmkTgt`, `presetBounceEnd`, and `bounceEnd` attributes added to the target and behavior elements.

`pml.pptxExtReg.contentPartAndInk` covers the content-part group. A `grpSp` offers a 2010 `contentPart` choice whose fallback is an `sp`. The `spTree` and `grpSp` elements carry an ink choice, either the 2010 content part or an ink-action element from MS-ODRAWXML, whose fallback is a `pic`.

`pml.pptxExtReg.zoomChoices` covers the zoom choices. Section, slide, and summary zooms each have their own 2016 namespace and their own choice. The section and slide zooms fall back to a `pic`, and the summary zoom falls back to a `grpSp`.

`pml.pptxExtReg.chartAndOfficeAppExt` covers the chart flag and the Office app choices. The chart flag sits on `presentationPr`, and the web-extension choice on `spTree` and `grpSp` falls back to a `pic`.

## Registry by feature

`pml.pptxExtReg.mediaAndTracksExt` lists three GUIDs. The media child sits on `nvPr` and the show-media-controls child sits on `showPr`. The tracks-info child sits on the media extension list and belongs to a later section of this specification.

`pml.pptxExtReg.sectionExt` lists one GUID. It sits on the presentation extension list and wraps the section list.

`pml.pptxExtReg.slideShowExt` lists four GUIDs. Two are on `showPr`, for `browseMode` and the laser color. Two are on `sld`, for the laser trace list and the show-event list.

`pml.pptxExtReg.imageExt` lists two GUIDs on `presentationPr`, for discarding image edit data and for the default image dpi.

`pml.pptxExtReg.mathExt` lists one GUID on `presentationPr`, which wraps the drawing-level math element defined in MS-ODRAWXML.

`pml.pptxExtReg.changeTrackingIdExt` lists two GUIDs. The `modId` child sits on the shape's `nvPr`, and the `creationId` child sits on the slide's common data.

`pml.pptxExtReg.commentExt` lists three GUIDs. One is on the comment author for presence, one is on the comment for threading, and one is on the slide for the comment relationship. Presence and threading are absent from PowerPoint 2010, and the comment relationship is Office 365 only.

`pml.pptxExtReg.guideExt` lists six GUIDs for guides: the presentation's slide and notes guides, and the slide guides on the layout, slide master, handout master, and notes master.

`pml.pptxExtReg.narrationExt` lists one GUID for the narration flag on `nvPr`.

`pml.pptxExtReg.viewModeAndDesignExt` lists two GUIDs. The read-only recommendation sits on `presentationPr`, and the design-element flag sits on `nvPr`.

`pml.pptxExtReg.classificationAndDesignerExt` lists two GUIDs, both on the shape's `nvPr`: one for the classification child and one for the designer properties child.

`pml.pptxExtReg.designerTagsExt` lists one GUID on the slide-list entry (`sldId`), for the designer tag list.

## Viewer checklist

`pml.pptxExtReg.viewerChecklist` gathers the rules. Match each `ext` by its host and GUID together. Choose AlternateContent branches by namespace and element name. Keep unknown `ext` children, and do not drop a host element because one child is unfamiliar. Use the listed fallback when a namespace is not understood. Honor the product notes, since several of these extensions are absent from older PowerPoint versions.
