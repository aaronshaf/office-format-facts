---
id: "pdf/xmp-metadata-schemas"
title: "PDF XMP metadata packets, RDF schemas, and document information precedence"
format: "pdf"
elements: ["Metadata","Subtype","XML","xpacket","xmpmeta","RDF","Description","dc:title","dc:creator","xmp:CreateDate","pdf:Producer","pdfaid","pdfuaid","pdfxid","xmpRights","pdfaExtension","xmpMM","Info","EncryptMetadata"]
facts: ["pdf.xmp.metadataStreamObjects","pdf.xmp.xpacketEnvelope","pdf.xmp.plaintextStoragePolicy","pdf.xmp.rdfDescriptionLayout","pdf.xmp.dublinCoreContainers","pdf.xmp.basicAndPdfProperties","pdf.xmp.profileIdentificationPrefixes","pdf.xmp.rightsManagementFields","pdf.xmp.pdfaExtensionSchemaContainer","pdf.xmp.infoStreamPrecedence","pdf.xmp.dateSyntaxBridging","pdf.xmp.namespacePrefixConventions","pdf.xmp.mediaManagementIdentifiers","pdf.xmp.viewerChecklist"]
tests: ["corpus/pdf/d01-syntax-xref.pdf", "corpus/pdf/d25-archival-accessibility.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF XMP metadata packets, RDF schemas, and document information precedence

**What a viewer does with it:** unpack catalog and object-level Metadata XML streams, walk RDF Dublin Core and Adobe schema properties, honour PDF 2.0 precedence over the legacy Info dictionary, and surface archival or accessibility identification markers without treating cleartext XMP on encrypted files as accidental.

## Metadata streams and the XMP packet

The catalog references a stream typed Metadata with subtype XML. The bytes wrap an XMP packet: a begin processing instruction with the fixed packet id, the RDF payload, and an end instruction marked read-only or writable. The same stream type may hang off pages, images, form objects, fonts, or ICC profiles when resource-specific metadata is needed.

Writers store the XML in UTF-8 or UTF-16 without compressing the stream when possible so indexers can read titles without running PDF filters. Encryption interacts through EncryptMetadata: when true the metadata stream is ciphertext; when false the catalog metadata may stay cleartext while page content remains encrypted.

## RDF layout and schema properties

Inside the packet, an xmpmeta element contains rdf:RDF and one or more rdf:Description blocks grouped by namespace prefix. Dublin Core uses container types deliberately: title and description are language alternatives with an x-default item, creators form an ordered sequence, subjects and languages use bags, and rights notices are alternatives.

XMP Basic carries CreateDate, ModifyDate, MetadataDate, and CreatorTool. The PDF schema adds Producer, Keywords, PDFVersion, and trapped status. Profile markers use pdfaid part, conformance, and rev fields, pdfuaid part for accessibility levels, and pdfxid GTS_PDFXVersion for prepress variants. Rights management adds Marked, UsageTerms, and WebStatement. Media management supplies DocumentID, InstanceID, and OriginalDocumentID for versioning workflows.

PDF/A extension schema containers describe custom namespaces through pdfaSchema, pdfaProperty, pdfaType, and pdfaField entries so validators accept corporate metadata.

## Info dictionary precedence and dates

PDF 2.0 deprecates descriptive Info keys and treats catalog XMP as authoritative when both exist. CreationDate and ModDate remain in Info and must track xmp:CreateDate and xmp:ModifyDate. PDF/A-1 through PDF/A-3 writers synchronise every mirrored field; readers should prefer XMP for title, author, subject, keywords, creator, producer, and trapped status.

XMP dateTimes follow ISO 8601 with a time-zone designator; Info dates use the D:YYYYMMDDHHmmSSOHH'mm' form. Converters map between them but may drop sub-second precision when writing Info.

## Viewer checklist

- Parse catalog Metadata XML before trusting Info text keys.
- Prefer XMP descriptive fields in PDF 2.0 while still displaying synchronized date entries.
- Choose dc:title and dc:description x-default Alt items for UI strings.
- Read pdfaid, pdfuaid, and pdfxid markers before enabling strict profile modes.
- Treat intentionally cleartext metadata on encrypted files as public to indexers.