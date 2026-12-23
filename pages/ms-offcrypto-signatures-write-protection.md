---
id: "ms-offcrypto/signatures-write-protection"
title: "MS-OFFCRYPTO RC4 Summary Capsule, Write Protection, CryptoAPI Signatures, and XML-DSig/XAdES"
format: "ooxml"
elements: ["EncryptedStreamDescriptor","Encrypted Summary stream","Write Protection","TimeEncoding","CertificateInfo","_signatures","SignedInfo","SignatureValue","KeyInfo","idPackageObject","idOfficeObject","SignatureInfoV1","XAdES"]
facts: ["offcrypto.sig.rc4SummaryStreamDescriptor","offcrypto.sig.rc4EncryptedSummaryStream","offcrypto.sig.binaryWriteProtectionVariants","offcrypto.sig.isoWriteProtectionHashing","offcrypto.sig.timeEncoding","offcrypto.sig.certificateInfoRecord","offcrypto.sig.cryptoApiSignaturesStream","offcrypto.sig.cryptoApiHashAndSign","offcrypto.sig.xmlSignedInfoShell","offcrypto.sig.idPackageObjectManifest","offcrypto.sig.idOfficeObjectMetadata","offcrypto.sig.xadesProfileChoices"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# MS-OFFCRYPTO RC4 Summary Capsule, Write Protection, CryptoAPI Signatures, and XML-DSig/XAdES

**What a viewer does with it:** for RC4 CryptoAPI workbooks that use a summary capsule, decrypt the descriptor trailer and each indexed payload with the correct block number; treat write-reservation metadata as non-confidential; recompute CryptoAPI MD5 digest trees (with format-specific filters) before checking RSA signatures in `_signatures`; for XML signatures, validate `#idPackageObject` and `#idOfficeObject` references, honor manifest exclusions, surface Office metadata as display-only, and apply XAdES rules when extended blocks are present.

## RC4 CryptoAPI Encrypted Summary Stream

- **Descriptor record:** 4-byte offset and size within the summary blob, 2-byte block index for key derivation, 1-byte name length, a flags byte whose low bit marks stream versus storage, 4 ignored bytes, then a UTF-16 null-terminated name.
- **Summary layout:** optional application-named stream; if used, root `0x05DocumentSummaryInformation` must exist empty and root `0x05SummaryInformation` must be missing. The blob begins with offset and size of the encrypted descriptor table, variable ciphertext, then an encrypted descriptor count and array. Embedded streams, storages (serialized as CFB bytes), and both summary property streams are encrypted with increasing block numbers; the descriptor table and the leading offset fields use block zero.

## Document Write Protection

- **Word (method 1):** plaintext write-reservation secret in the word binary layout; not encryption.
- **Excel (method 2):** 16-bit verifier from the XOR password-verifier derivation; section 2.3 encryption may still apply.
- **PowerPoint (method 3):** plaintext reservation secret; pairing with encryption is discouraged, and encryption without a user password uses the specification default passphrase.
- **ECMA-376:** Part 4 settings elements govern ZIP packages instead of these binary methods.
- **ISO-style hash:** 1–255 Unicode characters, named hash (SHA-1/256/384/512, MD5, MD4, MD2, RIPEMD-128/160, WHIRLPOOL), salt up to 65,536 bytes, spin count up to 10,000,000; initial digest is hash of salt plus password, then repeated hashing with an appended little-endian counter beginning at zero until the recorded spin count is exhausted.

## CryptoAPI Binary Signatures

- **TimeEncoding:** 8-byte UTC instant with dword halves swapped relative to FILETIME; assign HighDateTime to `dwHighDateTime` and LowDateTime to `dwLowDateTime` before display. Used for `ExpireTime` and `SignTime` in certificate records.
- **CertificateInfo:** size-prefixed header fields including MD5 `AlgIDHash` `0x00008003`, signer and issuer UTF-16 names, RSA signature octets in little-endian order, DER certificate, little-endian serial with trimmed leading zeros, and issuer ASN.1 blob.
- **`_signatures` stream:** one root stream holds a structure with intermediate certificate store bytes, reserved zero, an array of one CertificateInfo per signature, and a zero end marker. The store omits self-signed roots and end-entity certificates.
- **Digest and sign:** MD5 accumulator walks the compound file: append storage GUID, sorted stream names and payloads (Excel `Workbook` filter, PowerPoint `Current User` name-only), then sorted child storages recursively. Exclude `0x06DataSpaces`, `0x05Bagaaqy23kudbhchAaq5u2chNd`, `_signatures`, and `0x09DRMContent`. Final digest is MD5 of accumulated data plus signing FILETIME UTC, then RSA-signed. IRM files hash decrypted cleartext storage first, then the whole file again with the same exclusion.

## XML-DSig Shell and Office Objects

- **SignedInfo:** C14N 1.0 canonicalization plus two references, `#idPackageObject` and `#idOfficeObject`, each with an application-chosen digest method. **SignatureValue** and **KeyInfo** follow XML-DSig.
- **idPackageObject:** manifest references for every in-scope stream, plus `SignatureProperties` with a signing-time property. Exclude listed storages (including `Xmlsignatures` and `MsoDataStore` and their descendants) and streams `0x09DRMContent`, `_signatures`, and both `0x05` summary streams. Excel `Workbook` uses the spreadsheet manifest filter; PowerPoint `Current User` hashes as empty.
- **idOfficeObject:** `SignatureInfoV1` in the digsig namespace with required display and provider fields (`SetupID` GUID, comments, image, versions, resolutions, provider id/url, bitmask details, signature type 1 or 2). Type 2 adds `idValidSigLnImg` and `idInvalidSigLnImg` objects. Optional delegate fields and ignored `ManifestHashAlgorithm`; optional `SignatureInfoV2` address lines support XAdES production place metadata.

## XAdES Extensions

- EPES through X-L profiles may appear; ignore unrecognized optional nodes. When XAdES is used, require `SigningCertificate`, `SigningTime`, and `SignaturePolicyIdentifier`. Timestamps use DER encapsulation. XAdES-C needs complete certificate and revocation reference sets; validation timestamps use `SigAndRefsTimeStamp`. Validation-value profiles populate `CertificateValues` and `RevocationValues`. A reference must cover `SignedProperties`, preferably directly in `SignedInfo`, or inside a manifest object with id `idXAdESReferenceObject`.