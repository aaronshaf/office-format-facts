---
id: "pml/zoom-tracks-revisions"
title: "Zoom objects, media tracks, revisions, and presentation extensions (MS-PPTX §2.1–§2.2, §2.7–§2.15, §2.17, §2.22)"
format: "ooxml"
facts: ["pml.zoomExt.zoomAcb","pml.zoomExt.zoomObjectProperties","pml.zoomExt.sectionZoom","pml.zoomExt.slideZoom","pml.zoomExt.summaryZoom","pml.zoomExt.summaryZoomObject","pml.zoomExt.trackPart","pml.zoomExt.tracksInfo","pml.zoomExt.trackModel","pml.zoomExt.revisionInfoPart","pml.zoomExt.revInfoModel","pml.zoomExt.changesInfoPart","pml.zoomExt.chgInfoTree","pml.zoomExt.monikersCreationId","pml.zoomExt.changeBits","pml.zoomExt.readonlyRecommended","pml.zoomExt.classification","pml.zoomExt.designAndPlaceholder"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Zoom objects, media tracks, revisions, and presentation extensions

**What a viewer does with it:** resolve Zoom `AlternateContent` choices (or paint the pic/group fallback), attach WebVTT captions from `tracksInfo`, merge client revision clocks and `chgInfo` monikers for co-authoring, and honor read-only, classification, Designer, and cameo-placeholder extensions.

## Zoom objects

Under `p:spTree` or `p:grpSp`, `mc:AlternateContent` carries one of three choices:

| Choice namespace | Element | Fallback |
|------------------|---------|----------|
| `office/powerpoint/2016/sectionzoom` | `sectionZm` | `p:pic` |
| `office/powerpoint/2016/slidezoom` | `sldZm` | `p:pic` |
| `office/powerpoint/2016/summaryzoom` | `summaryZm` | `p:grpSp` |

Shared tile chrome is `zmPr` (`CT_ZoomObjectProperties` in `office/powerpoint/2016/6/main`): required `blipFill` and `spPr`, required GUID `@id`, `@returnToParent` (default `true`), `@imageType` (`preview` default vs `cover`), optional `@transitionDur`, `@showBg` (default `true`).

- **Section Zoom:** `sectionZmObj/@sectionId` GUID of a `p14:section`.
- **Slide Zoom:** required `@sldId`; optional `@cId` creation stamp.
- **Summary Zoom:** zero or more `summaryZmObj` plus exactly one of empty `gridLayout` or `fixedLayout`. Each object has required `@sectionId`, optional alt-text `@title`/`@descr`, and percentage `@offsetFactorX`/`Y` (default `0`) plus `@scaleFactorX`/`Y` (default `100000`). Offsets apply under `fixedLayout`.

## Media tracks / closed captions

A Track part is `text/vtt` reached by explicit `relationships/track` (`office/2017/04/relationships/track`) from a slide, layout, or master. TargetMode may be Internal or External. The part has no outbound links.

`tracksInfo` hangs off `p14:media` `extLst` URI `{3AFAAA56-56D3-431D-BCD4-E75A35582382}` (`office/powerpoint/2017/3/main`). Required `@displayLoc`: `media` (on the player) or `slide` (on the slide). Each `track` has GUID `@id`, required `@label`, optional `@lang`, and `a:AG_Blob` (`r:embed` and/or `r:link`; `r:link` wins when both exist).

## Revision info and co-authoring change tracking

| Part | Media type | Incoming relationship | Root |
|------|------------|-----------------------|------|
| Revision Information | `application/vnd.ms-powerpoint.revisioninfo+xml` | implicit Internal `relationships/revisionInfo` from Presentation | `revInfo` |
| Changes Information | `application/vnd.ms-powerpoint.changesinfo+xml` | implicit Internal `relationships/changesInfo` from Presentation | `chgInfo` |

Each part is optional (at most one), Internal-only, and has no outbound links.

`revInfo` (`office/powerpoint/2015/10/main`) lists `client` (`CT_ClientRevision`): required string `@id` (`ST_ClientID`), optional `@v` / `@vWet` (`ST_ClientRevisionNumber`, default `0`), required `@dt`. Numbers increase per client; the pair `(id, number)` is the unique revision key. `vWet` is the last local revision a peer already persisted.

`chgInfo` (`office/powerpoint/2013/main/command`) lists per-user `docChgLst` → `docChg` (`CT_DocumentChanges`) with required `docMkLst` and `@chg`. Children: `sldChg`, `sldMasterChg`, `cmAuthorChg`. Slide/master/layout descriptors name the object via `sldMkLst` / `sldMasterMkLst` / `sldLayoutMkLst` and may nest `spChg`, `grpChg`, `graphicFrameChg`, `picChg`, `inkChg`, `cxnChg` (plus `cmChg` on slides and `sldLayoutChg` on masters).

Monikers: `CT_SlideMoniker` / `CT_MainMasterMoniker` / `CT_SlideLayoutMoniker` require the matching numeric `@sldId` and may carry `@cId` (`ST_CreationId` unsignedInt, the `p14:creationId` stamp). `@chg` is a space-separated `ST_*ChangeBits` list (`addSld`, `addSp`, `chgLayout`, `modNotes`, …).

## Read-only, classification, Designer, placeholders

- **`readonlyRecommended`** on `presentationPr` ext `{1BD7E111-0CB8-44D6-8891-C1BB2F81B7CC}`: required boolean `@val` — suggested read-only with an edit override.
- **`classification`** on `nvPr` ext `{1162E1C5-73C7-4A58-AE30-91384D911F3F}`: `@val` `none` / `hdr` / `ftr` / `watermark`.
- **`designPr`** on `nvPr` ext `{E7BDC344-281C-4309-B0C6-D0EE65EED2A8}`: `@edtDesignElem` (default `false`) plus optional `designTagLst`. The same tag list also appears on `sldId` ext `{E3EDB536-0D56-4F60-86BA-61A60CA02DAB}`. Each `designTag` is a required `@name`/`@val` pair.
- **`phTypeExt`** (`office/powerpoint/2023/02/main`): `type` is `cameo` or `unknown` (empty stubs). Cameo placeholders host camera/avatar frames; unknown must round-trip.
