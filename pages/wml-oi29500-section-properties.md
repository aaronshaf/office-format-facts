---
id: "wml/oi29500-section-properties"
title: "WordprocessingML section properties: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:bottom","w:col","w:cols","w:left","w:lnNumType","w:paperSrc","w:pgBorders","w:pgMar","w:pgNumType","w:pgSz","w:printerSettings","w:right","w:sectPr","w:top","w:type"]
facts: ["wml.oi29500Section.pageBorderCornerAttrs","wml.oi29500Section.sideBorderImageId","wml.oi29500Section.colDefinition","wml.oi29500Section.colsLayout","wml.oi29500Section.lnNumType","wml.oi29500Section.paperSrc","wml.oi29500Section.pgBordersDefaults","wml.oi29500Section.pgMarLimits","wml.oi29500Section.pgNumType","wml.oi29500Section.pgSz","wml.oi29500Section.printerSettingsDiscarded","wml.oi29500Section.sectPrRsidsAndPlacement","wml.oi29500Section.sectPrPrevTextDirection","wml.oi29500Section.typeValRequired","wml.oi29500Section.crossReferenceOnly"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML section properties

**What a viewer does with it:** lay out sections with Word’s readings for columns, margins, page size, borders, line numbers, and section-break placement.

## Page borders

Section `bottom` and `top` borders ignore corner-line attributes and custom `id` links. Section `left` and `right` borders ignore `id`. Other border behaviour comes from the shared bar, run-border, and field notes referenced in the fact bundle.

`pgBorders` defaults `zOrder` to `front` and `offsetFrom` to `text`.

## Columns and line numbers

`col` uses `space` `0` when missing. When parent `cols` has `equalWidth` false, each `col` must carry `w`.

`cols` keeps `num` in 1..45, defaults `equalWidth` to true, and when widths differ requires `num` to match the child count (missing `num` counts as 1).

`lnNumType` limits `start` to 0..32767 and treats it as lines to skip before numbering begins; `countBy` is 1..100.

## Margins, size, and numbering

Horizontal `pgMar` fields (`right`, `left`, `header`, `footer`, `gutter`) are each at most 31680 twips. `top` and `bottom` are each between -31680 and 31680.

`pgSz` keeps `code` in 0..118. Height and width must be at least margin- and column-carved minima and at most 31680 twips.

`pgNumType` requires `chapStyle` as an unsigned byte, defaults `chapSep` to `hyphen` and `fmt` to `decimal`, and treats `start` as unsigned 32-bit.

`paperSrc` tray codes are unsigned 16-bit values passed through to Windows DEVMODE.

## Section breaks and printer data

`type` requires `val` in Word even when optional in ISO/IEC 29500.

`sectPr` records `rsidSect` as the last edit session for the section properties. Other rsid children on `sectPr` are ignored; Word copies rsids from the hosting paragraph (or the final paragraph for the document-end section). `sectPr` is not allowed on paragraphs inside tables, headers, footers, notes, comments, or text boxes.

Previous-section properties get their text direction overwritten from the following section.

Word discards `printerSettings` and its related part on save.

## Viewer checklist

- Ignore border corner and image `id` attributes Word drops.
- Default equal-width columns and reconcile `num` with `col` children.
- Clamp margins and page dimensions to Word’s twip limits.
- Source revision ids from paragraphs, not from `sectPr` directly.
- Require `w:type/@val` for strict Word compatibility.