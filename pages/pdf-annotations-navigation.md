---
id: "pdf/annotations-navigation"
title: "PDF annotations, appearance streams, link actions, destinations, and outlines"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["/Annots","/Rect","/F","/AP","/AS","/Dest","/A","/Outlines","/PageLabels","/Tabs","/AF"]
facts: ["pdf.annot.commonDict","pdf.annot.flagsBitmask","pdf.annot.appearanceStreams","pdf.annot.subtypesAndPdf20","pdf.annot.explicitDestinations","pdf.annot.namedDestinations","pdf.annot.linkAndNavigationActions","pdf.annot.unsafeActionsPolicy","pdf.annot.documentOutlines","pdf.annot.pageLabels","pdf.annot.catalogViewModes","pdf.annot.tabsAndAssociatedFilesPdf20","pdf.annot.viewer"]
tests: ["corpus/pdf/d08-annotations-navigation.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF annotations, links, destinations, and outlines

**What a viewer does with it:** filter `/Annots` entries by `/F` flags, fit `/AP /N` (keyed by `/AS`) onto normalized `/Rect` bounds, resolve `/Outlines`, `/PageLabels`, and named or explicit `/Dest` targets, and block unsafe action types and URI schemes.

## Annotation dictionaries, flags, and appearance streams

Page `/Annots` entries require `/Subtype` and `/Rect` (normalized to `[min(x), min(y), max(x), max(y)]`), defaulting `/F` to `0`, `/Border` to `[0 0 1]` (superseded by `/BS` `/W 1`, `/S /S`, `/D [3]`), and optional `/C` (`0`, `1`, `3`, or `4` floats). PDF 2.0 adds annotation-level `/CA` and `/ca` opacity (default `1.0`).

1-based bit positions in `/F` govern rendering and interaction: `Invisible` (bit 1), `Hidden` (bit 2, suppresses view, print, and interaction), `Print` (bit 3), `NoZoom` (bit 4), `NoRotate` (bit 5), `NoView` (bit 6, screen-hidden while still printable if `Print` is set), `ReadOnly` (bit 7, ignored for `/Widget`), `Locked` (bit 8), `ToggleNoView` (bit 9), and `LockedContents` (bit 10).

`/AP` binds `/N` (normal), `/R` (rollover -> `/N`), and `/D` (down -> `/N`) either directly to a Form XObject or to a state dictionary selected by `/AS`. Viewers transform the appearance `/BBox` through `/Matrix` (default identity) and apply an affine scale-and-translate into normalized `/Rect`. PDF 2.0 requires `/AP /N` on every visible annotation except `/Popup`, `/Projection`, `/Link`, and zero-area boxes. Among core subtypes, text markups (`/Highlight`, `/Underline`, `/Squiggly`, `/StrikeOut`) read 8-number `/QuadPoints` groups across both counter-clockwise and Z-order vertex sequences; PDF 2.0 introduces `/RichMedia` and `/Projection` while deprecating `/Sound` and `/Movie`.

## Destinations, link actions, and safety policy

Explicit destinations target an indirect Page reference (or 0-based page index in `/GoToR`) with one of eight view modes: `/XYZ` (`left`, `top`, `zoom` where `null` or `zoom == 0` leaves current state intact), `/Fit`, `/FitH`, `/FitV`, `/FitR`, `/FitB`, `/FitBH`, and `/FitBV`. Named destinations dispatch by object type: PDF names read `/Root /Dests`, whereas byte strings search the `/Root /Names /Dests` name tree via unsigned bytewise `/Limits` down to `/Names`, unwrapping `<< /D [...] >>` when present.

On `/Link` annotations (`corpus/pdf/d08-annotations-navigation.pdf`), `/A` and `/Dest` are mutually exclusive (`/A` wins if both appear), and `/H` highlight defaults to `/I`. Safe navigation actions (`/GoTo` with `/D` or PDF 2.0 `/SD`, `/GoToR`, `/GoToE`, `/URI` resolved via `/Root /URI /Base`, and `/Named` `/NextPage`/`/PrevPage`/`/FirstPage`/`/LastPage`) execute on click, whereas `/JavaScript`, `/Launch`, `/SubmitForm`, `/ImportData`, `/RichMediaExecute`, automatic `/AA` triggers, and `javascript:`, `file:`, `data:`, or `vbscript:` URIs must stay disabled in read-only viewers (permitting only `https:`, `http:`, and `mailto:` on explicit clicks).

## Outlines, page labels, view modes, and 2.0 navigation keys

- **Outlines (`/Root /Outlines`):** doubly-linked sibling lists (`/First`, `/Last`, `/Prev`, `/Next`, `/Parent`) carry `/Title`, optional `/Dest` or `/A`, `/Count` (`> 0` expanded descendant count, `< 0` collapsed descendant count), `/C` DeviceRGB title colour (`[0.0 0.0 0.0]` default), and `/F` style bits (1 italic, 2 bold). Viewers track visited object IDs to reject cyclic outline links (`corpus/pdf/d08-annotations-navigation.pdf` exercises a bookmark tree).
- **Page labels (`/Root /PageLabels`):** `/Nums` pairs 0-based start indices with `/S` (`/D`, `/R`, `/r`, `/A`, `/a`, or omitted), `/P` prefix (`""`), and `/St` start (`1`); absent `/PageLabels`, pages label `1..N`.
- **View defaults & PDF 2.0 additions:** `/PageMode` defaults to `/UseNone`, `/PageLayout` defaults to `/SinglePage`, and `/ViewerPreferences` defaults `/DisplayDocTitle false`, `/Direction /L2R`, and `/NonFullScreenPageMode /UseNone`. Page `/Tabs` expands beyond 1.7 `/R`, `/C`, `/S` with PDF 2.0 `/A` and `/W`, and `/AF` attaches `/AFRelationship`-typed Associated Files across catalog, pages, annotations, XObjects, and structure nodes.

## Viewer checklist

- Normalize `/Rect`, obey `/F` (`Hidden`, `NoView` vs `Print`, `NoZoom`, `NoRotate`), and fit `/AP /N` (`/AS` state) into `/Rect`.
- Dispatch name vs byte-string `/Dest` lookups across `/Root /Dests` and `/Root /Names /Dests`, preserving view state on `null` or zero `/XYZ` parameters.
- Guard `/Outlines` traversal against cycles and render `/PageLabels` number-tree ranges with `1..N` fallback.
- Block `/JavaScript`, `/Launch`, `/SubmitForm`, `/AA`, and unsafe URI schemes while giving `/A` priority over `/Dest` on `/Link`.
