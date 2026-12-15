---
id: "pdf/pagination-imposition"
title: "PDF pagination, book spreads, ViewerPreferences, PageLabels, and outline styling"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["PageLayout","PageMode","ViewerPreferences","Direction","PrintScaling","Duplex","ViewArea","PageLabels","PrinterMark","XYZ","Fit","Outline","Thumb","Tabs"]
facts: ["pdf.page.layoutSpreadModes","pdf.page.viewerPrefsBindingDirection","pdf.page.viewerPrefsPrintDuplex","pdf.page.viewerPrefsBoxSelection","pdf.page.pageLabelsNumberTree","pdf.page.mixedSizesAndOrientations","pdf.page.boxNestingHierarchy","pdf.page.printerMarkAnnotations","pdf.page.explicitDestZoomModes","pdf.page.pageModeAndNonFullScreen","pdf.page.outlineItemStylingAndCount","pdf.page.thumbnailStream","pdf.page.tabsFocusOrder"]
tests: ["corpus/pdf/d22-pagination-imposition.pdf", "corpus/pdf/d02-pages-boxes.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF pagination, book spreads, `ViewerPreferences`, `PageLabels`, and outline styling

**What a viewer does with it:** arrange pages into single/continuous/book-spread views with `/L2R` or `/R2L` binding, honor print scaling and duplex hints, display Roman/prefix `/PageLabels`, preserve zoom on `/XYZ` `null` destinations, style and collapse outlines by `/Count` sign, and follow `/Tabs` focus order.

## Page layout, reading direction, and print preferences

- **Spread & chrome modes**: `/PageLayout` selects `SinglePage`, `OneColumn`, `TwoColumnLeft`, `TwoColumnRight`, `TwoPageLeft`, or `TwoPageRight` (solo cover page); `/PageMode` opens `UseNone`, `UseOutlines`, `UseThumbs`, `FullScreen`, `UseOC`, or `UseAttachments` (with `/NonFullScreenPageMode` fallback).
- **Binding & printing**: `/ViewerPreferences` sets `/Direction` (`/L2R` vs `/R2L`), `/PrintScaling` (`/None` vs `/AppDefault`), `/Duplex`, `/PickTrayByPDFSize`, `/PrintPageRange`, `/NumCopies`, and `/ViewArea`/`/ViewClip`/`/PrintArea`/`/PrintClip`.
- **Heterogeneous pages & boxes**: each `/Page` leaf may override `/MediaBox`, `/CropBox`, `/Rotate`, and `/UserUnit`; `/CropBox`, `/BleedBox`, `/TrimBox`, and `/ArtBox` clamp to `/MediaBox`; `/PrinterMark` annotations carry crop/registration marks outside `/TrimBox`.

## Page labels, destinations, outlines, and focus order

- **`/PageLabels`**: number tree keyed by 0-based page index with `/S` (`/D`, `/R`, `/r`, `/A`, `/a`, or omitted), `/P` prefix, and `/St` start (default `1`).
- **Destinations & outlines**: `/XYZ` `null` (or `0` zoom) preserves current viewer coordinates/zoom; outline items support `/C` RGB colour, `/F` (bit 1 italic, bit 2 bold), and signed `/Count` (negative = initially collapsed).
- **Thumbnails & focus**: `/Thumb` provides optional pre-rendered previews; `/Tabs` (`/R`, `/C`, `/S`, PDF 2.0 `/A`, `/W`) sets keyboard Tab order across links and form widgets.

## Viewer checklist

- Lay out each page's viewport dimensions individually to support mixed portrait/landscape documents.
- Respect `/PrintScaling /None` for exact-size forms and labels, and `/Direction /R2L` for RTL facing spreads.
- Keep outline nodes with negative `/Count` collapsed initially, and preserve current zoom when `/XYZ` zoom is `null` or `0`.
- Follow `/Tabs /S` (structure order) on tagged accessible documents.
