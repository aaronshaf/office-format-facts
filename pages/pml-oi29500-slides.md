---
id: "pml/oi29500-slides"
title: "PresentationML slides, placeholders, embedded objects, and tags: MS-OI29500 notes (Part 1 §19.3)"
format: "Office Open XML PresentationML (slide parts, shapes, embedded objects, and tags)"
elements: ["bg","bgPr","blipFill","cSld","controls","custData","grpSpPr","notesMaster","notesStyle","nvPr","ph","sld","spPr","xfrm","control","embed","link","oleObj","tag"]
facts: ["pml.oi29500Slides.backgroundBlackWhiteMode","pml.oi29500Slides.bgPrGroupFillForbidden","pml.oi29500Slides.sharedElementCrossReferences","pml.oi29500Slides.controlsElementPlacement","pml.oi29500Slides.custDataIdResolution","pml.oi29500Slides.notesMasterShapeOrder","pml.oi29500Slides.notesStyleScope","pml.oi29500Slides.nvPrPhotoAndPlaceholderRestrictions","pml.oi29500Slides.placeholderIdxRules","pml.oi29500Slides.placeholderInheritanceModel","pml.oi29500Slides.sldRootElement","pml.oi29500Slides.controlShowAsIconAndThumbnail","pml.oi29500Slides.embedAndLinkOleRoles","pml.oi29500Slides.tagNameValueRequired","pml.oi29500Slides.tagTimingValue"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# PresentationML slides, placeholders, embedded objects, and tags

**What a viewer does with it:** render slide parts the way Office does. Honour which background fills and common-data containers are legal, match placeholders to layouts by the right key, paint notes shapes in order, load OLE objects from the package or an external link, and read the tag values Office uses to store animation timing.

## Backgrounds and shared drawing notes

The bwMode attribute on a background matters only when the view is black and white. A group fill is not a legal child of a background's property block, so drop it. Picture fills, group shape properties, shape properties, and 2D transforms on graphic frames carry the same behaviour as their DrawingML definitions; read those notes rather than expecting a PresentationML-specific variant.

## Common slide data, notes, and customer data

A controls element may not appear under cSld in a handout master, a notes slide, or a notes master; ignore it there. A custData id must resolve to an entry in the customer data store, and an unresolved id should be reported rather than guessed. The notesMaster element is the notes-master instance; its shapes stack in document order, and the notes text is drawn above everything else. notesStyle governs notes text in both the notes page view and the notes master view. Each slide part uses sld as its document root.

## Non-visual properties and placeholders

isPhoto has no effect on the nvPr of a group. A ph marker is not allowed under connector or group non-visual properties. Placeholder idx values may not be 0xffffffff on masters, notes masters, handout masters, layouts, or notes slides. Within any of those containers, idx values must be distinct, and two slide placeholders may not share an idx unless it is 0xffffffff. A slide placeholder with a regular idx needs a layout placeholder with matching attributes.

Inheritance is keyed differently in the two places. A slide placeholder inherits from the layout placeholder with the same idx. A notes-slide placeholder inherits from the notes master placeholder with the same type.

## Embedded objects and controls

The embed element stores an OLE object inside the package; the link element references an external OLE object. oleObj is the shared description used by both. The showAsIcon attribute records the user's preference for an icon instead of the native rendering. imgW and imgH give the cached thumbnail's dimensions, not the frame size, and the same applies on control and oleObj.

## Tags and animation timing

Office requires both name and val on each tag, and tag names must be unique within one tagLst when compared without regard to case. The TIMING tag holds per-slide auto-advance data. Its value is a string of pipe-separated entries, each a number of seconds with exactly one decimal digit. Each entry is the advance time for one animation build, and the first zero marks when the slide appears during a show. An empty value means the slide has no animation builds.

## Viewer checklist

- Drop grpFill inside bgPr, and drop controls under handout, notes, and notes-master cSld.
- Resolve custData ids against the customer data store and report the ones that do not resolve.
- Paint notes master shapes in document order with note text on top.
- Reject isPhoto on group nvPr and ph on connector or group nvPr.
- Validate placeholder idx uniqueness per container and match slide placeholders to layout placeholders by idx; match notes-slide placeholders to the notes master by type.
- Load embed content from the package; treat link as an external reference.
- Use showAsIcon for icon-or-native choice and imgW/imgH for the thumbnail size.
- Require name and val on tags, detect duplicate names case-insensitively, and parse TIMING as pipe-separated one-decimal seconds.
