---
id: "pdf/arlington-version-predicates"
title: "PDF Arlington version predicates and easily missed dictionary defaults"
format: "pdf"
elements: ["Catalog","Version","SpiderInfo","NeedAppearances","OpenAction","Info","Page","UserUnit","Font","Encoding","ToUnicode","Widths","ImageMask","SMask","FormType","Annot","Action","StructElem","Encrypt","XRef","Trailer"]
facts: ["pdf.arlington.catalogVersionOverride","pdf.arlington.catalogPdf20Deprecations","pdf.arlington.pageInheritableKeys","pdf.arlington.pageUserUnit","pdf.arlington.fontEncodingToUnicodeWidths","pdf.arlington.imageXObjectExclusiveKeys","pdf.arlington.formXObjectDefaults","pdf.arlington.annotRequiredDefaults","pdf.arlington.actionTypesAndPdf20","pdf.arlington.structElemPdf20Keys","pdf.arlington.encryptVersionRevision","pdf.arlington.xrefStreamWIndexPrev","pdf.arlington.trailerXrefParity","pdf.arlington.indirectObjectOnly","pdf.arlington.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# PDF Arlington version predicates and easily missed dictionary defaults

**What a viewer does with it:** apply PDF 1.0→2.0 `SinceVersion` gates and silent defaults from the Arlington PDF Model so catalog version, inheritance, font widths, image/form exclusivity, encryption revisions, and xref-stream packing do not silently mis-render.

## Catalog version, deprecations, and page inheritance

`/Catalog /Version` (`SinceVersion` 1.4) overrides the `%PDF-x.y` header only when it names a *later* version; an older catalog value must not downgrade. PDF 2.0 deprecates catalog `/SpiderInfo`, `/AcroForm /NeedAppearances`, JavaScript `/OpenAction` execution, and trailer `/Info` keys other than `/CreationDate`/`/ModDate`.

Inheritable page keys are `/Resources`, `/MediaBox`, `/CropBox`, and `/Rotate`. Not inheritable: `/BleedBox`, `/TrimBox`, `/ArtBox`, `/UserUnit`, `/Tabs`, `/Annots`, `/Contents`. `/UserUnit` (`SinceVersion` 1.6) defaults to `1.0`, must be positive, and scales the default user-space unit from `1/72 in`.

## Fonts, images, forms, annotations, and actions

`/Encoding` chooses painted glyphs; `/ToUnicode` is extraction-only. The Type1/TrueType Standard 14 exemption is gone in PDF 2.0: `/FontDescriptor`, `/FirstChar`, `/LastChar`, and `/Widths` are required on every non-Type3 font.

For `/XObject /Image`, `/ImageMask true` forbids `/ColorSpace` and requires `/BitsPerComponent 1`. `/Mask` and `/SMask` are mutually exclusive. `/Matte` lives only on the `/SMask` stream. For `/XObject /Form`, `/FormType` is only `1` (default `1`), `/Matrix` defaults to `[1 0 0 1 0 0]`, `/BBox` is required, and `/Resources` may be omitted from PDF 1.2 onward (falling back to the page).

`/Annot` requires `/Rect` and `/Subtype`. `/F` defaults to `0`. `/Border` defaults to `[0 0 1]` when `/BS` is absent. `/P` (page reference) is optional. `/Action /Type /Action` is optional; `/S` is required; `/Next` is one dictionary or an array. PDF 2.0 deprecates `/Launch` `/Win`/`/Mac`/`/Unix`, `/Sound`, `/Movie`, and `/ImportData`, while `/SetOCGState` stays.

## Structure, encryption, xref, and indirect-only objects

PDF 2.0 `/StructElem` adds `/NS` (namespace ref, `SinceVersion` 2.0), `/Ref`, `/AF` (`SinceVersion` 2.0), `/Phoneme` (`SinceVersion` 2.0), and `/A`/`/C` attribute/class revision arrays.

`/Encrypt /V` 1 or 2 is RC4 (deprecated in PDF 2.0). `V=4` is AES-128 (`SinceVersion` 1.6). `V=5, R=6` is AES-256 (`SinceVersion` 2.0). `/StmF` and `/StrF` default to `/Identity`.

Cross-reference streams (`SinceVersion` 1.5) use `/W [w1 w2 w3]`; `w1=0` means every row's type is 1 (uncompressed). `/Index` defaults to `[0 Size]`. `/Prev` is a byte offset to the prior xref. Classic trailers and xref-stream dictionaries both require `/Size` and `/Root`; `/ID` is required when `/Encrypt` is present and required for all PDF 2.0 files.

Streams, `/Catalog`, `/Pages`, `/Page`, `/Info`, `/StructTreeRoot`, and `/FontFile*` must be indirect objects. In PDF 2.0 `/Encrypt` must be indirect as well.

## Viewer checklist

- Raise version from catalog `/Version` only when it is later than the header, and ignore PDF 2.0-deprecated `/SpiderInfo`, `/NeedAppearances`, and `/Info` keys other than dates.
- Inherit only `/Resources`, `/MediaBox`, `/CropBox`, and `/Rotate`; keep `/UserUnit` leaf-only with default `1.0`.
- Require `/FontDescriptor` plus `/FirstChar`/`/LastChar`/`/Widths` on every non-Type3 font in PDF 2.0; paint via `/Encoding`, extract via `/ToUnicode`.
- Enforce `/ImageMask` vs `/ColorSpace`, `/Mask` vs `/SMask`, and `/Matte`-on-`/SMask` exclusivity; default `/FormType` 1 and identity `/Matrix`.
- Default annot `/F` to `0` and `/Border` to `[0 0 1]` when `/BS` is missing; map Encrypt `V`/`R` with `/StmF`/`/StrF` default `/Identity`; decode xref-stream `W` with `w1=0` meaning type 1; keep Catalog/Pages/Page/Info/Encrypt/StructTreeRoot/`FontFile*` indirect.
