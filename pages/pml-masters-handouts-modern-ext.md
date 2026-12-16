---
id: "pml/masters-handouts-modern-ext"
title: "PowerPoint notes and handout masters, photo album, print/web props, and modern p14–p159 extensions"
format: "pptx"
elements: ["p:notesMaster","p:notesStyle","p:handoutMaster","p:photoAlbum","p:presentationPr","p:htmlPubPr","p:webPr","p:prnPr","p14:sectionLst","p14:media","p14:showEvtLst","p15:notesGuideLst","p15:sldGuideLst","p15:presenceInfo","p15:threadingInfo","p16:creationId","p159:morph","p:extLst","p:tagLst"]
facts: ["pml.modext.notesMaster","pml.modext.handoutMaster","pml.modext.photoAlbum","pml.modext.presentationPr","pml.modext.sectionLst","pml.modext.p14Media","pml.modext.showEvtLst","pml.modext.p15Guides","pml.modext.presenceAndThreading","pml.modext.creationAndTableIds","pml.modext.morphTransition","pml.modext.extLstDispatch","pml.modext.tagLst","pml.modext.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PowerPoint notes and handout masters, photo album, print/web props, and modern p14–p159 extensions

**What a viewer does with it:** lay out speaker-note and handout pages from their own masters, honor print `prnWhat` n-up counts, group slides into `p14:section` folders, play trimmed `p14:media` during slideshow, and round-trip unknown `p:ext` plus stable `p16:` GUIDs.

## Notes master, handout master, photo album, and `presProps`

`ppt/notesMasters/notesMaster1.xml` (`p:notesMaster`) owns the notes-page placeholders `sldImg`, `body`, `hdr`, `ftr`, `dt`, and `sldNum`. `p:notesStyle` supplies nine paragraph levels (`a:lvl1pPr` … `a:lvl9pPr`). `p:clrMap` remaps theme slots for notes independently of the slide master.

`ppt/handoutMasters/handoutMaster1.xml` (`p:handoutMaster`) owns handout `hdr` / `ftr` / `dt` / `sldNum` chrome. Printed sheets tile **1, 2, 3, 4, 6, or 9** slide thumbs — never 5-, 7-, or 8-up.

`p:photoAlbum` on the presentation records album designer state: `@bw` (grayscale pictures), `@showCaptions`, `@layout` (`fitToSlide`, `1pic`, `2pic`, `4pic`, plus the `*Title` variants), and `@frame` (`frameStyle1` … `frameStyle7`).

`ppt/presProps.xml` (`p:presentationPr`) holds `p:htmlPubPr` (save-as-web), `p:webPr` (browser/kiosk looping and animation), and `p:prnPr` with `@prnWhat` (`slides`, `handouts1|2|3|4|6|9`, `notes`, `outline`), `@clrMode` (`clr`, `gray`, `pureBw`), and `@frameSlides`.

## Sections, media, show events, guides, comments, and IDs

`p14:sectionLst` lives in a presentation `p:extLst`. Each `p14:section` has `@name`, a GUID `@id`, and `p14:sldIdLst` membership so the sorter can collapse groups.

`p14:media` points at `ppt/media/*` through `r:embed` or `r:link`. `p14:trim` `@st` / `@end` (milliseconds) crop playback; `p14:fade` ramps audio/video; `p14:bmkLst` names seek points.

`p14:showEvtLst` restages live-show actions. `p14:laserClr` is the pointer colour. `p14:bmkTgt` seeks a named media bookmark.

`p15:notesGuideLst` and `p15:sldGuideLst` store authoring guides with `@orient` (`horz` / `vert`), `@pos` (1/8 pt), and optional `a:srgbClr`. They do not print.

`p15:presenceInfo` binds comment authors to provider/user identities. `p15:threadingInfo` reconstructs PowerPoint 2013+ reply trees.

`p16:creationId` is a stable slide GUID. `p16:rowId` / `p16:colId` stamp table rows and columns so morph, merge, and co-authoring keep identity.

## Morph, extension dispatch, and tags

`p159:morph` `@option` is `byObject`, `byWord`, or `byChar`. A `p:cNvPr/@name` starting with `!!` forces a cross-slide mate using the rest of the name.

Each `p:ext/@uri` GUID selects a nested payload. Unknown `p:ext` children must be preserved on save. `ppt/tags/tagN.xml` (`p:tagLst` / `p:tag` `@name` / `@val`) holds opaque key/value metadata.

## Viewer checklist

- Size notes pages from `p:notesSz` and fill `sldImg`/`body`/`hdr`/`ftr`/`dt`/`sldNum` from the notes master.
- Tile handouts to 1/2/3/4/6/9 thumbs using `p:prnPr/@prnWhat` and handout-master chrome.
- Group sorter navigation by `p14:sectionLst` and keep unknown `p:ext` wrappers on save.
- Play `p14:media` inside `@st`/`@end`, seek `p14:bmkTgt`, and restage `p14:laserClr` only during slideshow.
- Pair morph mates by identical names, honoring a leading `!!` as an explicit pin.
