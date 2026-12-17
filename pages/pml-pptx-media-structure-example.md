---
id: "pml/pptx-media-structure-example"
title: "Presentation embedded media structure example (MS-PPTX §3.2)"
format: "OOXML PresentationML (MS-PPTX)"
elements: ["pic","nvPicPr","nvPr","cNvPr","picLocks","videoFile","extLst","ext","media","trim","fade","bmkLst","bmk"]
facts: ["pml.pptxMediaEx.chapterRole","pml.pptxMediaEx.picHost","pml.pptxMediaEx.elidedSections","pml.pptxMediaEx.shapeIdentity","pml.pptxMediaEx.aspectLock","pml.pptxMediaEx.isoVideoLink","pml.pptxMediaEx.extShell","pml.pptxMediaEx.mediaEmbedRel","pml.pptxMediaEx.embedVsLinkSplit","pml.pptxMediaEx.trimWindow","pml.pptxMediaEx.trimUnits","pml.pptxMediaEx.fadeIn","pml.pptxMediaEx.bookmarkList","pml.pptxMediaEx.bookmarkTiming","pml.pptxMediaEx.mediaPartRole","pml.pptxMediaEx.distinctFromCatalog","pml.pptxMediaEx.prefixBindings","pml.pptxMediaEx.emptyBookmarkList","pml.pptxMediaEx.slideshowInteraction","pml.pptxMediaEx.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Embedded media structure example (video on a picture)

**What a viewer does with it:** resolve the ISO video link for bytes, read the 2010 media extension for trim, fade, and bookmarks, apply the clipped window during playback, and keep shape ids aligned with slideshow events.

Clause **3.2** shows one **embedded video** hosted on a **picture** shape. Normative media typing lives in clause **2**; this page records only the worked wiring from the structure example.

## Picture host and ISO hook

`pml.pptxMediaEx.picHost`: **pic** → **nvPicPr** → **nvPr** carries both ISO and extension children.

`pml.pptxMediaEx.shapeIdentity`: **cNvPr** supplies shape **id** and **name** labels used by timed show scripts.

`pml.pptxMediaEx.aspectLock`: **picLocks** **noChangeAspect** preserves frame proportions.

`pml.pptxMediaEx.isoVideoLink`: **videoFile** **r:link** targets the primary video relationship for playback bytes.

## Extension block

`pml.pptxMediaEx.extShell`: **extLst** **ext** with the well-known media URI wraps the 2010 **media** subtree.

`pml.pptxMediaEx.mediaEmbedRel` and `pml.pptxMediaEx.embedVsLinkSplit`: **media** **r:embed** points at the Media part authoring metadata, separate from **videoFile** **r:link**.

## Trim, fade, bookmarks

`pml.pptxMediaEx.trimWindow` and `pml.pptxMediaEx.trimUnits`: **trim** **st**/**end** bound the playable segment using universal time offsets.

`pml.pptxMediaEx.fadeIn`: **fade** **in** schedules a one-second fade-in after playback starts inside the trim window.

`pml.pptxMediaEx.bookmarkList` and `pml.pptxMediaEx.bookmarkTiming`: **bmkLst**/**bmk** expose named seek cues on the source timeline.

## Context

`pml.pptxMediaEx.mediaPartRole`: inline **nvPr** markup mirrors the clause **2.3.1.18** media complex type semantics.

`pml.pptxMediaEx.distinctFromCatalog`: clause **3.2** is a single walkthrough; see fact set **pml-pptx-transitions-media-extensions** for the broader extension inventory.

`pml.pptxMediaEx.slideshowInteraction`: clause **3.4** reuses the same video shape with **showEvtLst** timing; keep **cNvPr** **id** stable for **objId** references.

`pml.pptxMediaEx.emptyBookmarkList`: an empty **bmkLst** is valid when bookmarks are authored elsewhere.

`pml.pptxMediaEx.prefixBindings`: resolve **p**, **a**, **p14**, and **r** from ancestor xmlns declarations before reading qualified names.

## Checklist

`pml.pptxMediaEx.viewerChecklist`: link → embed → trim → fade → bookmarks → honor locks.