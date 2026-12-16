---
id: "pdf/a4-ua2-x-profiles"
title: "PDF/A-4 (4e/4f), PDF/UA-2, and PDF/X-4 / PDF/X-6 Conformance Profiles"
format: "pdf"
elements: ["OutputIntents","GTS_PDFA1","GTS_PDFX","AF","AFRelationship","StructTreeRoot","NS","FENote","Formula","Artifact","DisplayDocTitle","Lang","TrimBox","ArtBox","Trapped","UseBlackPtComp"]
facts: ["pdf.profile2.pdfa4Pdf20Baseline","pdf.profile2.pdfa4eAndPdfa4fLevels","pdf.profile2.pdfa4JsBanAndFormAppearances","pdf.profile2.pdfua2StructTreeAndPdf20Ns","pdf.profile2.pdfua2TitleDisplayAndLang","pdf.profile2.pdfua2DeprecatedPdf17Types","pdf.profile2.pdfua2MathMlAndAssociatedFiles","pdf.profile2.pdfx4TransparencyLayersAndBoxes","pdf.profile2.pdfx6Pdf20PageIntentsAndBpc","pdf.profile2.outputIntentsIccEmbedding","pdf.profile2.combinedPdf20Profiles","pdf.profile2.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PDF/A-4 (4e/4f), PDF/UA-2, and PDF/X-4 / PDF/X-6 Conformance Profiles

**What a viewer does with it:** inspect PDF 2.0 XMP profile markers (`pdfaid:part=4`, `pdfuaid:part=2`, `pdfxid`), render AcroForm widgets solely from embedded `/AP /N` streams, resolve PDF 2.0 `/NS` structure namespaces (including `FENote` and MathML 3.0 `/Formula`), and apply page-level `/OutputIntents` ICC profiles alongside `/UseBlackPtComp` and print-box constraints.

## PDF/A-4 archival profiles (`4`, `4e`, `4f`)

PDF/A-4 (ISO 19005-4) builds directly on `%PDF-2.0` (ISO 32000-2). Catalog `/Metadata` declares `pdfaid:part=4` and four-digit `pdfaid:rev=2020`, dropping the legacy `A`/`B`/`U` conformance tiers (Unicode mapping is universally required while tagging is optional). Trailer `/Info` is restricted to `/CreationDate` and `/ModDate` alone.

Two specialized variants cover technical attachments and 3D assets:

- **PDF/A-4e (`pdfaid:conformance="E"`):** engineering level allowing `/RichMedia` and `/3D` annotations carrying PRC or U3D 3D artwork.
- **PDF/A-4f (`pdfaid:conformance="F"`):** allows arbitrary non-PDF/A embedded files when every file specification appears in an `/AF` associated-files array with an explicit `/AFRelationship` (`/Source`, `/Data`, `/Alternative`, `/Supplement`, `/EncryptedPayload`, `/FormData`, `/Schema`, or `/Unspecified`).

Executable `/JavaScript`, `/XFA` payloads, and interactive appearance-mutating scripts remain forbidden; `/AcroForm /NeedAppearances` cannot be `true`, and every form widget must supply a static `/AP /N` normal appearance stream.

## PDF/UA-2 accessibility on PDF 2.0

PDF/UA-2 (ISO 14289-2) targets `%PDF-2.0` (`pdfuaid:part=2`) and mandates a complete `/StructTreeRoot` where every real content item is tagged and non-semantic layout chrome uses `/Artifact` marked-content sequences. Structure elements bind via `/NS` to the PDF 2.0 standard structure namespace (or map custom roles via namespace-aware `/RoleMapNS`).

Document-level metadata requires a non-empty XMP `dc:title`, `/ViewerPreferences /DisplayDocTitle true`, and a valid BCP 47 `/Lang` on the catalog (with local `/Lang` overrides on multilingual spans). Under the PDF 2.0 structure namespace, deprecated PDF 1.7 tags are replaced or removed: `Note` becomes `FENote` (carrying `NoteType` for footnote/endnote), `TOC` and `TOCI` give way to standard `L`/`LI`/`Lbl`/`LBody` lists with `Reference` links, and `Artifact` is barred as a structure element inside `/StructTreeRoot`. Equations inside `/Formula` embed child structure nodes using the MathML 3.0 structure namespace `/NS` or attach MathML 3.0 XML (`application/mathml+xml`) via `/AF` (`/AssociatedFiles`).

## PDF/X-4, PDF/X-6, and OutputIntents ICC rules

- **PDF/X-4 (ISO 15930-7):** permits live PDF transparency (`/SMask`, blend modes, alpha `< 1.0`), optional content layers (`/OCProperties`), 16-bit images, and JPEG2000 streams, while enforcing `/OutputIntents` (`/S /GTS_PDFX`), `/MediaBox` with mutually exclusive `/TrimBox` or `/ArtBox`, explicit `/Trapped` (`/True` or `/False`), full font embedding, and no encryption.
- **PDF/X-6 (ISO 15930-9):** moves prepress exchange onto `%PDF-2.0` (`pdfxid:GTS_PDFXVersion="PDF/X-6"`), adding per-page `/OutputIntents` overrides for mixed-substrate jobs, `/ExtGState /UseBlackPtComp` (ISO 18619 black-point compensation), spectral spot metadata (`CxF/X-4`), plus `PDF/X-6p` (external ICC reference) and `PDF/X-6n` (n-channel ICC) companions.
- **ICC embedding and combined profiles:** `/DestOutputProfile` embeds a valid ICC stream whose `/N` channel count matches uncalibrated `/Device*` colors (unless external references are permitted under `PDF/X-4p`/`X-6p`) and provides the default page transparency blending space when page groups omit `/CS`. Combined `%PDF-2.0` files conforming to PDF/A-4, PDF/UA-2, and PDF/X-6 share the same indirect `/DestOutputProfile` stream across `/GTS_PDFA1` and `/GTS_PDFX` `/OutputIntents` entries.

## Viewer checklist

- Read XMP catalog `/Metadata` (`pdfaid:part=4`, `pdfuaid:part=2`, `pdfxid`, `dc:title`) as canonical metadata rather than legacy trailer `/Info`.
- Paint AcroForm widgets strictly from `/AP /N` streams without evaluating JavaScript or ignoring missing appearances.
- Resolve PDF/UA-2 `/StructTreeRoot` nodes via PDF 2.0 `/NS` and `/RoleMapNS` (`FENote`, list-based TOCs, MathML 3.0 `/Formula`, `/AF`) alongside `/DisplayDocTitle` and `/Lang`.
- Apply page-level `/OutputIntents` and `/UseBlackPtComp` in PDF/X-6 before falling back to catalog intents, honoring `/TrimBox` vs `/ArtBox` exclusivity and `/DestOutputProfile` ICC calibration.
