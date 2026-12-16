---
id: "opc/digital-signature-markup"
title: "OPC digital signature parts and XML-DSig markup (§10.4–§10.5)"
format: "ooxml"
facts: ["opc.digsig.partsModel","opc.digsig.originPart","opc.digsig.xmlSignaturePart","opc.digsig.certificatePart","opc.digsig.schemaValidity","opc.digsig.noMceInSignatureParts","opc.digsig.signatureObjectCardinality","opc.digsig.signedInfoReferences","opc.digsig.allowedCanonicalization","opc.digsig.signatureMethodAlgorithms","opc.digsig.signedInfoReferenceScope","opc.digsig.manifestPartReferences","opc.digsig.digestMethodAlgorithms","opc.digsig.packageObjectStructure","opc.digsig.applicationObjectRules","opc.digsig.manifestUnderPackageObject","opc.digsig.signatureTimeProperty","opc.digsig.xpathDisallowed"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OPC digital signature markup

**What a verifier does with it:** start from the package-level Digital Signature Origin relationship, open each linked XML Signature part, validate OPC-flavored W3C XML-DSig markup, then check digests listed under the package `Object` manifest. Rendering ignores signature metadata.

## Signature parts in the ZIP

Signatures are detached parts:

| Part | Role | Cardinality | Body | Media type (Annex E) |
|------|------|-------------|------|----------------------|
| Origin | Navigation hub | ≤1 (required if any signature exists) | Empty | `application/vnd.openxmlformats-package.digitalsignature-origin` |
| XML Signature | One `Signature` tree | ≥0, many allowed | Markup per §10.5 | `application/vnd.openxmlformats-package.digitalsignature-xmlsignature+xml` |
| Certificate | X.509 blob | Optional | DER certificate | `application/vnd.openxmlformats-package.digitalsignature-certificate` |

Relationships (Annex E suffixes): `…/digital-signature/origin` from the package, `…/digital-signature/signature` from origin to each signature part, `…/digital-signature/certificate` from a signature part to a certificate part. Multiple XML Signature parts linked from one origin are independent co-signatures.

Trust material may live in `KeyInfo`, a certificate part, or an external store. One certificate part may back several signatures.

## Document constraints

Each XML Signature part must be well-formed XML obeying Part 1 §6.2.5 rules and validate against both `xmldsig-core-schema.xsd` and `opc-digSig.xsd`. Algorithm URIs follow XML-DSig or RFC 6931 identifiers (described here by short names only).

Markup Compatibility (Part 3 MCE) elements or attributes are forbidden inside signature parts. `ds:XPath` filter elements are forbidden everywhere in OPC signatures.

## `Signature` skeleton

- Exactly one OPC-specific `Object` with `Id="idPackageObject"`.
- Zero or more additional application-defined `Object` elements (`Id` absent or not `idPackageObject`; avoid Office-reserved ids like `idOfficeObject`).

`SignedInfo` must include exactly one `Reference` to the package `Object`, and may reference other `Object` nodes. Those references must target nodes within the same `Signature` and should point at `Object` elements.

Canonicalization is limited to REC-xml-c14n (with or without comments) on `CanonicalizationMethod` and on permitted `Transform` steps.

### Signing and digest algorithms

Recommended `SignatureMethod` algorithms: XMLDSig-more RSA-SHA256/384/512 and ECDSA-SHA256/384/512. Discourage DSA-SHA1, RSA-SHA1, and ECDSA-SHA1. RSA keys must be ≥1024 bits (2048+ recommended). Prefer NIST curves from SP 800-56A with ≥128-bit strength.

Recommended `DigestMethod` algorithms: XML Encryption SHA-256, XMLDSig-more SHA-384, XML Encryption SHA-512. Discourage SHA-1. Forbid MD5.

## Package `Object` content

`Id="idPackageObject"` contains only:

1. `Manifest` — lists signed package parts.
2. `SignatureProperties` — holds signing-time metadata.

OPC extension elements use the `package/2006/digital-signature` vocabulary.

### Manifest references

Each `Manifest/Reference/@URI` names a package part (absolute part name, no fragment) and must append `?ContentType=` plus that part’s media type. At validation, compare the query value to `[Content_Types].xml` using a case-insensitive match.

### Signing time

Under `SignatureProperties`, one `SignatureProperty` with `Id="idSignatureTime"` contains only a `SignatureTime` element. `Target` is empty or a fragment referencing the root `Signature/@Id`. `SignatureTime` carries `Format` (a W3C date/time format token such as `YYYY-MM-DDThh:mmTZD`) and `Value` (the instant in that format). Treat this timestamp as informational unless external proof exists.

## Application objects

Optional vendor `Object` elements are signed via extra `SignedInfo` references. OPC generation/validation workflows in companion pages focus on `idPackageObject`; verify application objects only when the consumer understands that extension.