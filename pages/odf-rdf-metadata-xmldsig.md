---
id: "odf/rdf-metadata-xmldsig"
title: "ODF RDF Metadata Manifest, Inline RDFa, XML-DSig Package Signatures, and XAdES"
format: "odf"
elements: ["pkg:Document","pkg:MetadataFile","text:meta","text:meta-field","text:bookmark-start","dsig:document-signatures","ds:Signature","ds:Reference","xades:SigningCertificateV2","xades:SigningTime","xades:SignatureTimeStamp"]
facts: ["odf.rdfsig.manifestRdfPart","odf.rdfsig.pkgOntologyClassesAndPredicates","odf.rdfsig.xmlIdElementAnchoring","odf.rdfsig.inContentRdfaAttributes","odf.rdfsig.metaFieldCachedContent","odf.rdfsig.signatureStreams","odf.rdfsig.documentSignaturesRoot","odf.rdfsig.referenceCoverageInvariant","odf.rdfsig.canonicalizationAndDigests","odf.rdfsig.xadesQualifyingProperties","odf.rdfsig.unencryptedSignaturesRule","odf.rdfsig.partialCoverageAndViewerStatus","odf.rdfsig.viewerChecklist"]
written_from: "facts only (no spec text in writer context)"
---

# ODF RDF Metadata and XML-DSig Package Signatures

**What a viewer does with it:** display inline `<text:meta>` text and cached `<text:meta-field>` values directly in paragraph flow without querying RDF graphs, treat `manifest.rdf` and `META-INF/*signatures*` as non-layout streams, and—when displaying signature trust status—check cryptographic hashes, XAdES bindings, and full archive coverage.

## RDF manifest (`manifest.rdf`) and ontology links

ODF packages place `manifest.rdf` at archive root, declared in `META-INF/manifest.xml` with `@manifest:media-type="application/rdf+xml"`, to index companion RDF/XML metadata files inside the ZIP.

Its vocabulary uses `pkg:Document` (the package), `pkg:File` (and ODF subclasses like `odf:ContentFile` and `odf:StylesFile`), `pkg:MetadataFile` (companion RDF graphs), and `pkg:Element` (and `odf:Element`). Predicates connect these nodes via `pkg:hasPart`, `pkg:path` (archive stream path), and `pkg:idref` (matching element `@xml:id` values).

## Anchoring with `@xml:id`, inline RDFa, and `<text:meta-field>`

Content nodes such as `<text:p>`, `<text:h>`, `<text:bookmark-start>`, `<table:table-cell>`, `<text:meta>`, and `<text:meta-field>` accept unique `@xml:id` (`NCName`) tokens so external RDF triples can attach to exact positions without changing pagination.

Inline `<text:meta>` spans and `<text:bookmark-start>` markers also carry RDFa attributes (`@xhtml:about`, `@xhtml:property`, `@xhtml:datatype`, `@xhtml:content`), where `@xhtml:content` overrides the literal string while `<text:meta>` children render normally in text flow. Computed `<text:meta-field>` elements (requiring `@xml:id` and optionally `@style:data-style-name`) store pre-formatted inline text so static readers print the cached field output directly.

## XML-DSig streams, coverage invariants, and XAdES

ODF splits package signatures across two unencrypted `META-INF/` streams omitted from standard manifest content entries:

- **`META-INF/documentsignatures.xml`:** certifies package content, styles, metadata, and media streams.
- **`META-INF/macrosignatures.xml`:** certifies executable scripts inside `Basic/` and `Scripts/`.

Both files wrap one or more W3C `<ds:Signature>` blocks inside `<dsig:document-signatures @dsig:version="1.2">`. Inside `<ds:SignedInfo>`, a full document signature lists `<ds:Reference @URI>` entries (root-relative paths without a leading `/`) covering every ZIP stream except `META-INF/documentsignatures.xml` itself (and sibling signature files) plus optional cached data under `META-INF/external-data/`.

XML streams undergo canonicalization (`Exclusive XML C14N`, `XML C14N 1.1`, or legacy `C14N 1.0`) before hashing, whereas binary streams (`mimetype`, images, embedded objects) hash raw uncompressed bytes; SHA-256+ replaces legacy SHA-1 in modern ODF signatures. For XAdES long-term validation, `<ds:Object>/<xades:QualifyingProperties>` binds `<xades:SigningCertificateV2>` and `<xades:SigningTime>` inside signed references while attaching `<xades:SignatureTimeStamp>` for timestamp verification.

Signature streams remain plaintext XML in `META-INF/` with no `manifest:encryption-data`. Viewers lay out pages independently of signature checks, and any trust badge must flag unsigned ZIP entries outside `META-INF/*signatures*` and `META-INF/external-data/` as partial-coverage warnings.

## Viewer checklist

- Ignore `manifest.rdf` and companion `application/rdf+xml` graphs during visual layout.
- Render `<text:meta>` inline runs and cached `<text:meta-field>` character content directly without running RDF queries.
- Ignore `@xml:id` and `xhtml:*` RDFa metadata during rendering unless surfacing semantic inspectors.
- Keep `META-INF/documentsignatures.xml` and `macrosignatures.xml` plaintext and separate from content layout.
- Enforce SHA-256+ digests, C14N transforms, XAdES certificate checks, and complete ZIP coverage before asserting full signature validity, warning on unreferenced extra entries.
