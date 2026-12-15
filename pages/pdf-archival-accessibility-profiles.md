---
id: "pdf/archival-accessibility-profiles"
title: "PDF/A archival, PDF/UA accessibility, and PDF/X print conformance rules"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["OutputIntents","GTS_PDFA1","GTS_PDFX","Metadata","StructTreeRoot","Artifact","Figure","Alt","Lang","Tabs","TrimBox","ArtBox","Trapped"]
facts: ["pdf.archival.pdfaForbiddenFeatures","pdf.archival.pdfaXmpIdentification","pdf.archival.pdfaOutputIntentRequired","pdf.archival.pdfaFontEmbeddingAndToUnicode","pdf.archival.pdfaInfoXmpSync","pdf.archival.pdfuaTagCompleteness","pdf.archival.pdfuaAltTextAndLang","pdf.archival.pdfuaTableHeadersAndTabsS","pdf.archival.pdfua2Namespaces","pdf.archival.pdfxBoxExclusivity","pdf.archival.pdfxOutputIntentAndTrapped","pdf.archival.pdfaExtensionSchemas","pdf.archival.viewerChecklist"]
tests: ["corpus/pdf/d25-archival-accessibility.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF/A archival, PDF/UA accessibility, and PDF/X print conformance rules

**What a viewer does with it:** apply archival and print `/OutputIntents` ICC profiles, honor complete `/StructTreeRoot` tagging and `/Artifact` exclusions for accessible DOM/screen-reader output, and enforce PDF/X page-box and metadata invariants.

## PDF/A archival constraints

- **Forbidden features**: all PDF/A parts forbid `/Encrypt`, `LZWDecode`, external stream files (`/F`), and interactive scripting/multimedia actions (`JavaScript`, `Launch`, `Sound`, `Movie`); PDF/A-1 additionally forbids transparency, `JBIG2Decode`, `JPXDecode`, `/OCProperties`, and `/EmbeddedFiles`, whereas PDF/A-2..4 allow transparency and (in PDF/A-3/4f) associated embedded files (`/AF`).
- **XMP & OutputIntents**: `pdfaid:part` (`1..4`) and `pdfaid:conformance` (`A`/`B`/`U`, or `E`/`F` with `pdfaid:rev 2020` in PDF/A-4) identify compliance inside catalog `/Metadata`; custom XMP namespaces require `pdfaExtension:schemas` declarations. Uncalibrated `/Device*` colours require an `/OutputIntents` `/GTS_PDFA1` ICC profile, every visible font (including Standard 14) must be embedded with matching `/Widths`, and `/Info` entries must stay synchronized with XMP (or be omitted except dates in PDF/A-4).

## PDF/UA accessibility and PDF/X print rules

- **PDF/UA-1 & PDF/UA-2**: every real content item must be tagged in `/StructTreeRoot` while decorative rules and pagination are marked `/Artifact`. Catalog `/Lang` (BCP 47), `/ViewerPreferences /DisplayDocTitle true`, `/Figure /Alt`, `/TH /Scope` (or `/TD /Headers`), and `/Tabs /S` on pages with annotations are mandatory. PDF/UA-2 (`pdfuaid:part 2`) targets PDF 2.0 with explicit `/NS` namespaces (including MathML).
- **PDF/X print exchange**: pages must define `/MediaBox` plus either `/TrimBox` or `/ArtBox` (never both), with optional `/BleedBox` enclosing `/TrimBox`. Files require `/OutputIntents /GTS_PDFX`, an explicit `/Trapped` value (`/True` or `/False`), and no encryption.

## Viewer checklist

- Apply `/OutputIntents` `/GTS_PDFA1` or `/GTS_PDFX` ICC profiles to uncalibrated device colour spaces.
- Honor `/Artifact` marked content so running headers and footers stay out of reflow and assistive output.
- Bind catalog `/Lang`, `/Figure /Alt`, `/TH /Scope`, and page `/Tabs /S` to accessible DOM semantics.
- Treat `/TrimBox` and `/ArtBox` as mutually exclusive print-boundary declarations in PDF/X files.
