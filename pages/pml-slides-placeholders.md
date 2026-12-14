---
id: "pml/slides-placeholders"
title: "PresentationML slides, master/layout inheritance, and placeholders"
format: "OOXML PresentationML"
elements: ["p:sldIdLst","p:sldSz","p:sld","p:sldLayout","p:sldMaster","p:ph","p:spTree","p:txBody"]
facts: ["pml.ns","pml.slideList","pml.slideSize","pml.hierarchy","pml.placeholder","pml.shapeTree","pml.textBody","pml.notes","pml.viewer"]
tests: ["corpus/pptx/p01-title-body-slide.pptx", "corpus/pptx/p02-notes-zorder.pptx", "corpus/pptx/alloy-dangling-slide.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# PresentationML slides, masters, and placeholders

**What a viewer does with it:** order the deck from `p:sldIdLst`, read slide dimensions in EMU from `p:sldSz`, resolve placeholder transforms and styles across `slide -> slideLayout -> slideMaster`, paint `p:spTree` back-to-front, and scale `a:rPr/@sz` by hundredths of a point.

## Slide ordering, dimensions, and hierarchy

`/ppt/presentation.xml` specifies display order in `p:sldIdLst/p:sldId` (resolved via `presentation.xml.rels`) and slide canvas width/height in EMU inside `p:sldSz`. Each slide resolves missing shape boxes, fills, and list styles first from its `p:sldLayout` and then from its `p:sldMaster`.

## Placeholders, paint order, text sizes, and notes

Shapes with `p:ph` pair against layout and master templates by `p:ph/@idx` first or `p:ph/@type` (`title`, `ctrTitle`, `subTitle`, `body`, `dt`, `ftr`, `sldNum`, `pic`, `tbl`, `obj`). Elements inside `p:cSld/p:spTree` layer back-to-front in XML document order. Inside `p:txBody`, DrawingML `a:rPr/@sz` stores hundredths of a point (`2400 = 24 pt`). Speaker notes live separately under `/ppt/notesSlides/notesSlideN.xml`.

## Viewer checklist

- Order slides via `p:sldIdLst` relationships rather than zip entry names.
- Resolve `slide -> slideLayout -> slideMaster` inheritance when matching placeholders.
- Divide `a:rPr/@sz` by `100` for points and keep `notesSlide` text off the slide stage.
