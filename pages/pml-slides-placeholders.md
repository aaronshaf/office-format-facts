---
id: "pml/slides-placeholders"
title: "PresentationML slides, master/layout inheritance, and placeholders"
format: "OOXML PresentationML"
elements: ["p:sldIdLst","p:sldSz","p:sld","p:sldLayout","p:sldMaster","p:ph","p:spTree","p:txBody"]
facts: ["pml.ns","pml.slideList","pml.slideSize","pml.hierarchy","pml.placeholder","pml.shapeTree","pml.textBody","pml.notes","pml.slides.colorMapAndOverride","pml.slides.notesAndHandoutMasters","pml.slides.layoutTypesAndFlags","pml.slides.backgroundCascade","pml.slides.spTreeAndMasterZOrder","pml.viewer"]
tests: ["corpus/pptx/p01-title-body-slide.pptx", "corpus/pptx/p02-notes-zorder.pptx", "corpus/pptx/alloy-dangling-slide.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# PresentationML slides, masters, and placeholders

**What a viewer does with it:** order slides from `p:sldIdLst` in `/ppt/presentation.xml` (`http://schemas.openxmlformats.org/presentationml/2006/main`), size the stage from `p:sldSz`, resolve `clrMap`/`clrMapOvr`, backgrounds, and `p:ph` placeholders across `p:sld -> p:sldLayout -> p:sldMaster`, paint the 4-tier `p:spTree` stack back-to-front, and scale `a:rPr/@sz` by 100ths of a point.

## Deck ordering, sizes, masters, and color mapping

`/ppt/presentation.xml` orders `/ppt/slides/slideN.xml` via `p:sldIdLst/p:sldId/@r:id` in `presentation.xml.rels` (never by ZIP filename; dangling targets are witnessed in `corpus/pptx/alloy-dangling-slide.pptx`). `p:sldSz` defines slide EMUs (`@cx`, `@cy`, `@type` e.g. `screen4x3` `9144000 x 6858000` EMU or `screen16x9` `12192000 x 6858000` EMU).

`p:sldMaster/p:clrMap` maps the 12 logical color roles (`bg1`, `tx1`, `bg2`, `tx2`, `accent1`..`accent6`, `hlink`, `folHlink`) to `a:clrScheme` slots; `p:sldLayout`, `p:sld`, and `p:notes` carry optional `p:clrMapOvr` with either `a:masterClrMapping` (inherit master) or `a:overrideClrMapping` (local 12-role override).

Separate masters govern printed/notes views: `/ppt/notesMasters/notesMasterN.xml` (`p:notesMaster`, linked via `p:notesMasterIdLst` and `notesSlide.xml.rels`, sized by `p:notesSz`, supplying `sldImg`, `body`, `hdr`, `ftr`, `dt`, `sldNum` placeholders + `p:notesStyle`) and `/ppt/handoutMasters/handoutMasterN.xml` (`p:handoutMaster`, linked via `p:handoutMasterIdLst`).

## Backgrounds, layouts, placeholders, z-order, text, and notes

- **Background cascade (`p:cSld/p:bg`):** check `p:sld -> p:sldLayout -> p:sldMaster` (first present `p:bg` wins). `p:bgPr` holds inline fills (`a:solidFill`, `a:gradFill`, `a:blipFill`, `a:pattFill`, `a:noFill`), optional `a:effectLst`, and `@shadeToTitle`; `p:bgRef/@idx` maps `0`/`1000` to none, `1..999` into `a:fmtScheme/a:fillStyleLst`, and `1001+` to `(idx - 1000)` in `a:bgFillStyleLst` substituting child color for `phClr`.
- **Layout types & flags (`p:sldLayout`):** `@type` selects among 36 `ST_SlideLayoutType` presets (default `cust`; common `title`, `tx`, `twoColTx`, `tbl`, `chart`, `dgm`, `titleOnly`, `blank`, `secHead`, `twoObj`, `fourObj`, `objTx`, `picTx`, `cust`). Boolean defaults: `@showMasterSp="true"`, `@showMasterPhAnim="true"`, `@preserve="false"`, `@userDrawn="false"`.
- **Placeholders (`p:nvSpPr/p:nvPr/p:ph`):** pair slide placeholders to layout/master templates by `@idx` first, else `@type` across all 16 `ST_PlaceholderType` roles — text (`title`, `ctrTitle`, `subTitle`, `body`), slide chrome (`hdr`, `ftr`, `dt`, `sldNum`), and media/object slots (`obj`, `pic`, `tbl`, `chart`, `dgm`, `clipArt`, `media`, `sldImg`) — inheriting omitted geometry and text list styles downward.
- **4-tier z-order stack:** paint (1) resolved `p:bg`, (2) non-placeholder master `p:spTree` shapes when both layout and slide `@showMasterSp` are true, (3) non-overridden layout `p:spTree` shapes when slide `@showMasterSp` is true, and (4) `p:sld/p:cSld/p:spTree` shapes. Within each `p:spTree` or `p:grpSp`, `p:sp`, `p:grpSp`, `p:graphicFrame`, `p:cxnSp`, `p:pic`, and `p:contentPart` paint depth-first in XML document order.
- **Text & notes:** inside `p:txBody`, `a:rPr/@sz` uses hundredths of a point (`2400 = 24 pt`). Speaker notes live in `/ppt/notesSlides/notesSlideN.xml` via `slideN.xml.rels` and stay off the slide stage.

## Viewer checklist

- Follow `p:sldIdLst` relationships rather than sorting filenames lexically.
- Resolve `clrMap`/`clrMapOvr`, `p:bg`, and `p:ph` (`@idx` then `@type`) across `slide -> slideLayout -> slideMaster`, honoring `@showMasterSp` and depth-first `p:spTree` paint order.
- Divide `a:rPr/@sz` by `100` for points and exclude `notesSlideN.xml` from the main slide stage.
