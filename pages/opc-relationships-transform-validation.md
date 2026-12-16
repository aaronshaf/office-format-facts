---
id: "opc/relationships-transform-validation"
title: "OPC Relationships transform, signature generation, and validation (§10.5.8–§10.9)"
format: "ooxml"
facts: ["opc.digsig.transformAlgorithms","opc.digsig.relationshipsTransformElement","opc.digsig.relationshipReference","opc.digsig.relationshipsGroupReference","opc.digsig.relTransformVersioningStep","opc.digsig.relTransformSelectAndSort","opc.digsig.relTransformPreCanonicalize","opc.digsig.gen.referenceWorkflow","opc.digsig.gen.digestAlgorithms","opc.digsig.gen.signatureAlgorithms","opc.digsig.gen.certificateAndCoSigning","opc.digsig.val.referenceValidationOrder","opc.digsig.val.contentTypeQueryCheck","opc.digsig.val.digestAndSignatureSupport","opc.digsig.val.trustMaterial","opc.digsig.val.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Relationships transform, generation, and validation

**What a verifier does with it:** for each manifest entry targeting a `.rels` part, run the OPC Relationships transform, apply mandatory c14n, compare digests, then verify `SignedInfo` and `SignatureValue` with acceptable algorithms and trust material.

## Permitted transforms

On manifest `Reference/Transforms`, only three algorithms are valid:

1. REC-xml-c14n (comments off or on).
2. OPC Relationships transform (`package/2006/RelationshipTransform`).

The Relationships transform:

- Lives under a `Manifest` reference (not under `SignedInfo` object references).
- Contains one or more `RelationshipReference` (`SourceId` → `Relationship/@Id`) and/or `RelationshipsGroupReference` (`SourceType` → `Relationship/@Type`).
- Must be followed immediately by a REC-xml-c14n transform.
- Appears at most once per targeted Relationships part.

## Relationships transform algorithm

Both generators and validators must implement the same three steps on the Relationships part XML:

1. **MCE pass** — process with empty markup configuration and application configuration limited to the Relationships namespace (Part 3 rules).
2. **Filter and sort** — strip non-Relationships namespace declarations and any prefix on the root; keep relationships selected by `SourceId` or `SourceType` (ASCII case-insensitive matches); sort survivors by `Id` using case-sensitive lexicographic order.
3. **Normalize** — remove text nodes and comments; add `TargetMode="Internal"` when the attribute was omitted.

Feed the result into the trailing REC-xml-c14n transform declared in markup.

## Generating signatures

Reference generation (OPC package objects):

1. Build a `Manifest/Reference` per policy-selected part (part URI + `ContentType` query, correct transforms/digest).
2. Wrap references and `SignatureProperties/SignatureTime` in `Object Id="idPackageObject"`.
3. Add a `SignedInfo` reference over the canonicalized package object and complete XML-DSig signing.

Digest generation shall support SHA-256, SHA-384, and SHA-512 family identifiers; shall not emit MD5; should avoid SHA-1.

Signature generation shall support the same RSA/ECDSA XMLDSig-more algorithms as validation profiles, with RSA keys at least 2048 bits (never under 1024). Prefer FIPS 186-4 curves P-256, P-384, P-521.

Embed the signer certificate in `KeyInfo` or store it in a Digital Signature Certificate part and relate it from the XML Signature part. Additional signers add more XML Signature parts from the same origin; OPC does not define XML countersignature elements—parallel parts are independent.

## Validating signatures

Order of checks:

1. Validate the `SignedInfo` reference over `idPackageObject`.
2. For each `Manifest` reference: run XML-DSig reference validation, then confirm the `ContentType` query matches the resolved part media type (case-insensitive). Mismatches invalidate the reference even if the byte digest accidentally matches.
3. Verify `SignatureValue` using the certificate from `KeyInfo` when present, otherwise from a linked certificate part or external trust store.

Digest validators shall support SHA-256/384/512, shall reject MD5, may accept SHA-1 for legacy documents. Signature validators shall support the RSA/ECDSA XMLDSig-more set, shall accept RSA ≥2048 bits, must reject RSA keys under 1024 bits, may accept 1024–2047 for interop, and shall accept ECDSA on P-256/P-384/P-521.

Structural success does not imply trust—combine digest integrity with certificate policy.

## Verifier checklist

1. Find the origin part and enumerate XML Signature parts.
2. Reject MCE, `ds:XPath`, or disallowed transforms/canonicalization.
3. Validate XML and schemas; confirm `SignedInfo` includes the required package-object reference.
4. For each manifest item: match `ContentType`, apply Relationships transform + c14n for `.rels`, compare digests.
5. Verify signatures with supported algorithms and trusted keys.
6. Report status per signature when multiple XML Signature parts exist.