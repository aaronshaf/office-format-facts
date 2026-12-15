---
id: "pdf/multimedia-portfolios-profiles"
title: "PDF multimedia, 3D artwork, portfolios, interchange metadata, and conformance profiles"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["RichMedia","Screen","Rendition","3D","3DD","3DV","Collection","SpiderInfo","PieceInfo","ID","OutputIntents","Requirements","Legal","Metadata"]
facts: ["pdf.media.richMediaPdf20","pdf.media.screenAndRenditions","pdf.media.soundMovieDeprecation","pdf.media.3dAnnotations","pdf.portfolio.collectionDict","pdf.interchange.webCaptureAndPagePiece","pdf.interchange.fileIdentifiers","pdf.profile.pdfaCoreInvariants","pdf.profile.pdfuaCoreInvariants","pdf.profile.pdfxCoreInvariants","pdf.interchange.requirementsDict","pdf.interchange.legalAttestationAndPermissions","pdf.profile.pdf20CatalogMetadataDelta"]
tests: ["corpus/pdf/d15-multimedia-portfolios-profiles.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF multimedia, 3D artwork, portfolios, interchange metadata, and conformance profiles

**What a viewer does with it:** fall back cleanly to `/AP /N` poster appearances for RichMedia/Screen/3D annotations, detect `/Collection` PDF portfolios whose real files live in `/EmbeddedFiles`, maintain `/ID` and XMP `/Metadata` precedence, and recognize PDF/A, PDF/UA, and PDF/X conformance invariants.

## Multimedia, 3D artwork, and PDF 2.0 deprecations

- **RichMedia (PDF 2.0)**: `/Subtype /RichMedia` with `/RichMediaContent` (`/Assets`, `/Configurations`) and `/RichMediaSettings`; static viewers display `/AP /N`.
- **Screen & Renditions**: `/Subtype /Screen` selects `/MR` (media) or `/SR` (selector) renditions with `/MH` (must-honor) vs `/BE` (best-effort) playback constraints.
- **3D annotations**: `/Subtype /3D` embeds U3D or PRC streams (`/3DD`), camera views (`/3DV`), and activation rules (`/3DA`), with `/AP /N` as the 2D poster fallback.
- **Deprecations**: ISO 32000-2 deprecates `/Sound` and `/Movie` annotations/actions.

## Portfolios and document interchange dictionaries

- **Portfolios (`/Collection`)**: configures display (`/View` `/D`, `/T`, `/H`, `/C`), `/Schema` metadata columns, `/Sort`, and initial embedded document `/D` for `/Names /EmbeddedFiles`.
- **File IDs (`/ID`)**: two-element `[permanent_id, changing_id]` byte string array; required for encrypted PDF 1.7 files and all PDF 2.0 files.
- **Interchange & legacy keys**: ignore `/PieceInfo` private data, obsolete `/ProcSet` arrays, and deprecated `/SpiderInfo`; inspect `/Requirements` and `/Legal` when warning users about dynamic features; prefer catalog XMP `/Metadata` over deprecated `/Info` keys in PDF 2.0.

## Archival, accessibility, and print conformance profiles

- **PDF/A (ISO 19005)**: embedded fonts, `/GTS_PDFA1` OutputIntent for device colours, no encryption, no JavaScript/Launch/Sound/Movie, XMP `pdfaid:part` + `pdfaid:conformance`.
- **PDF/UA (ISO 14289)**: `/MarkInfo << /Marked true >>`, full `/StructTreeRoot`, `/Lang`, `DisplayDocTitle` + XMP `dc:title`, `/Artifact` tagging, `/Alt`/`/ActualText` on non-text content, and full Unicode mapping.
- **PDF/X (ISO 15930)**: `/GTS_PDFX` OutputIntent, `/MediaBox` + exactly one of `/TrimBox` or `/ArtBox`, embedded fonts, no encryption, and no transparency in PDF/X-1a/3.

## Viewer checklist

- Render `/AP /N` poster streams for unsupported `/RichMedia`, `/Screen`, `/3D`, `/Sound`, and `/Movie` annotations.
- Surface `/Names /EmbeddedFiles` prominently whenever catalog `/Collection` is present.
- Prefer catalog XMP `/Metadata` over `/Info` for document title, author, subject, and keywords.
- Honor `/GTS_PDFA1` and `/GTS_PDFX` `/OutputIntents` when rendering device colour spaces.
