---
id: "pdf/signatures-dss"
title: "PDF digital signatures, byte ranges, permissions, and the document security store"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Sig","DocTimeStamp","Filter","SubFilter","Contents","ByteRange","M","Name","Reason","Location","ContactInfo","Reference","SigRef","TransformMethod","TransformParams","DigestMethod","DocMDP","FieldMDP","UR3","Perms","Action","Fields","FT","V","SigFlags","Lock","DSS","Certs","OCSPs","CRLs","VRI"]
facts: ["pdf.sig.sigDictionaryKeys","pdf.sig.subFilterValues","pdf.sig.byteRangeCoverage","pdf.sig.contentsPlaceholder","pdf.sig.referenceTransform","pdf.sig.docMDPPermissionLevels","pdf.sig.permsCatalogEntry","pdf.sig.fieldMDPAction","pdf.sig.signatureFieldAndFlags","pdf.sig.dssDictionary","pdf.sig.vriKeyDerivation","pdf.sig.docTimeStampType","pdf.sig.incrementalPreservation"]
tests: ["corpus/pdf/d09-forms-security.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF digital signatures, byte ranges, permissions, and the document security store

**What a viewer does with it:** find the signature fields, take each signature's byte range, hash exactly those bytes, check the signed value against the signer's certificate, and decide whether any later change is allowed by the permission level the signature set. For long-term validation, the document's own security store supplies the certificates and revocation evidence that a validator needs after the signer's services are gone.

## The signature dictionary

A signature value is a dictionary with `Type /Sig`, or `Type /DocTimeStamp` for a PDF 2.0 document time stamp. It names a handler in `Filter`, commonly `Adobe.PPKLite`, and an encoding in `SubFilter`. The signature itself is a hex string in `Contents`, and `ByteRange` gives the four integers that delimit the signed bytes. Optional entries record the signing time, name, reason, location, and contact information.

The `SubFilter` names the encoding. ISO 32000-2 lists `adbe.pkcs7.detached` in the signature dictionary (and deprecates `adbe.pkcs7.sha1` and `adbe.x509.rsa_sha1`), and also requires `ETSI.CAdES.detached` (§12.8.3.4) and `ETSI.RFC3161` (§12.8.5) as PDF 2.0 tokens that originated in ETSI PAdES. A viewer that does not recognise a `SubFilter` should report the signature as unverifiable, not as valid.

## Byte ranges and the reserved placeholder

`ByteRange` is `[offset1 length1 offset2 length2]`. The first range starts at byte zero. The second range starts just after the hex string, so the `Contents` value itself, including its angle brackets, is the gap that is excluded from the digest. A digest over any other span fails for every correctly formed signature. The writer reserves a fixed-length, zero-padded hex string before it hashes, and the DER-encoded signature must fit inside that reservation. ISO 32000 does not prescribe a minimum reservation size (`d09-forms-security` has no signature `Contents` placeholder). A writer that reserves too little has to rewrite the file rather than patch it in place.

## Reference transforms and permissions

The `Reference` array lists `SigRef` entries. Each names a `TransformMethod` of `DocMDP`, `FieldMDP`, or `UR3`, and carries `TransformParams` whose keys depend on the method. A `DigestMethod` overrides the default digest when one is set.

A `DocMDP` transform carries a permission level `P`. Level `1` allows no changes at all, so any later update breaks the signature. Level `2`, the default, allows form filling and signing. Level `3` also allows creating or changing annotations. The catalog's `Perms` dictionary points at the certifying signature under `DocMDP`, and at a usage-rights signature under `UR3` for reader extensions.

A `FieldMDP` transform locks named fields. Its required `Action` is `All`, `Include`, or `Exclude`, and `Fields` gives the field names when `Action` is `Include` or `Exclude`. A locked field refuses edits even when the document otherwise permits form filling.

## Signature fields and flags

A signature field has `FT /Sig`, and its `V` entry refers to the signature dictionary. The `AcroForm` dictionary's `SigFlags` tells a viewer cheaply whether any signatures exist (bit 1) and whether the document is append-only (bit 2). That signal decides whether a viewer runs the full verification path at all.

## Document security store and validation data

The catalog's `DSS` dictionary holds `Certs`, `OCSPs`, and `CRLs` as arrays of stream references, so a validator can check a signature after the signer's responders have gone. `VRI` is keyed per signature: each key is the uppercase hexadecimal SHA-1 digest of the DER-encoded bytes inside that signature's `Contents` string, and its entry holds that signature's `Cert`, `OCSP`, `CRL`, and optional `TU` timestamp material.

## Document time stamps and multiple signatures

A `DocTimeStamp` is an ordinary signature dictionary under the byte-range rules, but it proves when the document existed rather than who signed it. A viewer should show it as a time record. Its main use is renewal: it covers earlier revisions so that older signatures stay checkable after their certificates approach expiry.

When several signatures accumulate through incremental updates, each one covers the bytes of the revision it was made against, including earlier signatures' `Contents`. Each signature excludes only its own `Contents` gap, so ByteRanges are nested rather than mutually exclusive. An earlier signature stays valid only if every later change is an appended update its permission level allows. A later update that rewrites any byte an earlier ByteRange hashed invalidates that earlier signature even though the file still opens, so each signature has to be reported on its own.

## Viewer checklist

- Check `SubFilter` first; report an unknown value as unverifiable.
- Hash exactly the two `ByteRange` spans and nothing else.
- Apply every `Reference` transform in order, and read the permission level from `DocMDP`.
- Read `SigFlags` before running a full verification pass.
- Look up validation material in `VRI` by the uppercase SHA-1 of the `Contents` bytes.
- Report each signature in a multi-signed file separately.
