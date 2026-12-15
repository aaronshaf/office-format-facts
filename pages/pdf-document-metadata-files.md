---
id: "pdf/document-metadata-files"
title: "PDF name and number trees, dates, text strings, file specifications, and document metadata"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Names","Dests","AP","JavaScript","EmbeddedFiles","Kids","Limits","Nums","Filespec","F","UF","EF","Desc","AFRelationship","AF","EmbeddedFile","Params","Size","CheckSum","CreationDate","ModDate","Title","Author","Trapped","Metadata","ViewerPreferences","HideToolbar","Direction","DisplayDocTitle","PrintScaling","Duplex","PageLayout","PageMode"]
facts: ["pdf.doc.nameTreeStructure","pdf.doc.nameTreeCatalogCategories","pdf.doc.numberTreeStructure","pdf.doc.treeKeyOrdering","pdf.doc.pdfDateSyntax","pdf.doc.textStringDecodeOrder","pdf.doc.fileSpecKeys","pdf.doc.afRelationshipAssociated","pdf.doc.embeddedFileStream","pdf.doc.infoDictionaryKeys","pdf.doc.xmpMetadataStream","pdf.doc.viewerPreferencesKeys","pdf.doc.pageLayoutAndMode"]
tests: ["corpus/pdf/d01-syntax-xref.pdf", "corpus/pdf/d08-annotations-navigation.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF name and number trees, dates, text strings, file specifications, and document metadata

**What a viewer does with it:** find named destinations, embedded files, and JavaScript through the catalog's name dictionary, decode the handful of text and date strings that describe the document, and choose the opening layout from the viewer preferences. Metadata lives in two places, the Info dictionary and an XMP packet, and a reader has to decide which one to trust.

## Name and number trees

A name tree is a sorted search structure. A leaf node holds a `Names` array of alternating keys and values. An intermediate node holds a `Kids` array of child nodes. Every non-root node carries a `Limits` pair giving the least and greatest key in its subtree, so a lookup descends by comparing the search key with those bounds and skips children whose range cannot contain it. The catalog's `Names` dictionary holds several such trees under separate keys: `Dests` for named destinations, `AP` for named appearance streams, `JavaScript` for named scripts, and `EmbeddedFiles` for attachments.

A number tree has the same shape with a `Nums` array and integer keys. Page labels and the structure parent map both use it, so one lookup routine serves both.

## Dates and text strings

A PDF date is written `D:YYYYMMDDHHmmSSOHH'mm'`. Only the year is required, later fields may be dropped from the right, and month and day default to 01 while the time fields default to 00. The offset letter is `+`, `-`, or `Z`, and the apostrophes are part of the syntax. Hand-written files often break the offset, so a reader should still take the leading fields when the tail is malformed.

Text strings are decoded by checking the bytes in order. A leading `FE FF` means UTF-16BE. In PDF 2.0, a leading `EF BB BF` means UTF-8. Anything else is PDFDocEncoding. A 1.7 reader does not give the UTF-8 mark any special meaning, so the same bytes decode differently in the two versions.

## File specifications and embedded files

A file specification dictionary has `F` (a byte string, the legacy name) and `UF` (a text string, the Unicode name). A reader should show `UF` when it is present and use `F` only as a fallback. `EF` maps platform keys to embedded stream references, and `Desc` gives a human-readable description.

The embedded stream is typed `EmbeddedFile`. Its `Params` dictionary records the uncompressed `Size`, creation and modification dates, and a `CheckSum` that is the MD5 digest of the uncompressed data. A reader can check an extracted attachment against these before it trusts the bytes.

In PDF 2.0, attachments can be tied to the object that uses them through `AF` arrays and an `AFRelationship` name. The standard names are `Source`, `Data`, `Alternative`, `Supplement`, `EncryptedPayload`, `FormData`, `Schema`, and `Unspecified` (the fallback when omitted or when no specific role applies).

## Document information and XMP

The Info dictionary carries `Title`, `Author`, `Subject`, `Keywords`, `Creator`, `Producer`, `CreationDate`, `ModDate`, and `Trapped`, where `Trapped` is a name of `True`, `False`, or `Unknown`. PDF 2.0 deprecates every key except `CreationDate` and `ModDate`, and descriptive metadata moves into the XMP packet referenced from the catalog's `Metadata` stream. The XMP packet is XML and is normally stored uncompressed so external tools can scan it. When the catalog's XMP metadata stream and the trailer's `Info` dictionary disagree, a PDF 2.0 reader prefers the XMP stream.

## Viewer preferences and opening layout

The catalog's `ViewerPreferences` dictionary carries hints such as `HideToolbar`, `HideMenubar`, `HideWindowUI`, `FitWindow`, and `CenterWindow`. `DisplayDocTitle` shows the document title in the window title bar. `Direction` set to `R2L` reverses reading order for right-to-left documents. `PrintScaling` and `Duplex` set print defaults, and `NumCopies` sets a default copy count. Viewers may honour these hints, but a user's own settings come first.

`PageLayout` chooses how pages sit on screen, from `SinglePage` (the default) through the two-column and two-page variants. `PageMode` chooses which side panel opens, from `UseNone` (the default) through outlines, thumbnails, attachments, and optional content. `FullScreen` starts presentation mode on open.

## Viewer checklist

- Descend name and number trees with `Limits`; never scan the whole `Names` array.
- Decode text strings by byte-order mark before falling back to PDFDocEncoding.
- Show `UF` before `F`, and verify an embedded file against `Size` and `CheckSum`.
- Prefer XMP over Info for descriptive fields in 2.0 files.
- Treat `ViewerPreferences` as hints, not as overrides of user settings.
