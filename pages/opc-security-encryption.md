---
id: "opc/security-encryption"
title: "OOXML container encryption, path traversal safety, external links, and macros"
format: "OOXML OPC"
elements: ["EncryptionInfo","EncryptedPackage","TargetMode","vbaProject.bin"]
facts: ["opc.security.oleEncryption","opc.security.zipTraversal","opc.security.externalRels","opc.security.macros","opc.security.viewer","opc.security.cfbAgileVsStandard","opc.security.wmlProtection","opc.security.xmlDigitalSignatures","opc.security.macroContentTypes","opc.security.ddeAndFieldVectors","opc.security.externalVectorsAndXmlSafety","opc.security.smlPmlProtection"]
tests: ["corpus/docx/alloy-traversal-part.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML container encryption and safety checks

**What a viewer does with it:** check container magic bytes for OLE CFBF `EncryptionInfo`/`EncryptedPackage`, reject unsafe ZIP/relationship paths (`..`, `\`, leading `/`), block `TargetMode="External"` fetches by default, and ignore `vbaProject.bin`.

## Container encryption vs edit protection

Encrypted OOXML files wrap `EncryptionInfo` and `EncryptedPackage` streams inside an OLE Compound File (CFBF magic `D0 CF 11 E0 A1 B1 1A E1`) instead of exposing a plaintext ZIP central directory. Inside `EncryptionInfo`:

- **Standard encryption:** `VersionMajor` `2`/`3`/`4`, `VersionMinor` `2` binary AES-ECB + SHA-1 header.
- **Extensible encryption:** `VersionMajor` `3`/`4`, `VersionMinor` `3` custom extensible XML header.
- **Agile encryption:** `VersionMajor` `4`, `VersionMinor` `4` (`0x00000040` reserved) XML Agile descriptor.
- **`EncryptedPackage`:** starts with an 8-byte little-endian `uint64` plaintext package size prefix.

By contrast, document and sheet protection markers are non-cryptographic UI/editing locks leaving all ZIP XML streams plaintext:

- **WordprocessingML (`/word/settings.xml`):** `w:documentProtection` (`none`, `readOnly`, `comments`, `trackedChanges`, `forms`, gated by `@w:enforcement="true"` and optional `@w:formatting`, with verifier attributes `w:algorithmName`, `w:hashValue`, `w:saltValue`, `w:spinCount`, `w:cryptAlgorithmSid`, `w:cryptSpinCount`, `w:hash`, `w:salt`) and `w:writeProtection/@w:recommended`.
- **SpreadsheetML & PresentationML:** `workbookProtection`, `sheetProtection`, `fileSharing`, and `p:presentation/p:modifyVerifier` carry salted hash verifiers (`algorithmName`, `hashValue`, `saltValue`, `spinCount`) or legacy XOR hashes (`workbookPassword`, `revisionsPassword`, `password`, `reservationPassword`).

Read-only viewers render protected documents, sheets, and presentations directly without prompting for an editing password.

## Digital signatures and macro content types

Signed packages declare `/_xmlsignatures/origin.sigs` from `/_rels/.rels` (relationship suffix `/digital-signature/origin`), which in turn links via `origin.sigs.rels` (`/digital-signature/signature`) to W3C XML-DSig parts (`/_xmlsignatures/sig*.xml`). Viewers ignore these non-visual signature parts during layout.

Macro-enabled `.docm`, `.xlsm`, and `.pptm` files use `application/vnd.` main overrides (`ms-word.document.macroEnabled.main+xml`, `ms-excel.sheet.macroEnabled.main+xml`, `ms-powerpoint.presentation.macroEnabled.main+xml`) and attach OLE CFBF `vbaProject.bin` (`ms-office.vbaProject`) alongside companions `vbaData.xml` and `vbaProjectSignature.bin`. Viewers render main XML normally and never execute `vbaProject.bin`.

## ZIP traversal, external vectors, DDE, and XML safety

Plaintext ZIP readers and OPC resolvers must reject empty names, leading `/`, backslashes `\`, and `.` or `..` traversal segments before extraction (illustrated in `corpus/docx/alloy-traversal-part.docx`), disable XML `DOCTYPE` and external entity expansion (XXE), and enforce quotas on decompressed stream bytes and expansion ratios.

Silent external relationship targets—`attachedTemplate`, `subDocument`, `frame`, `a:blip/@r:link`, `externalLinkPath`, and `TargetMode="External"` hyperlinks/subdocuments/images—must default to blocked against automatic network or UNC fetches without explicit user opt-in (allowing explicit hyperlink clicks only on safe schemes). Likewise, DDE and field constructs (`DDE`, `DDEAUTO`, `INCLUDETEXT`, `INCLUDEPICTURE`, `LINK`, `DATABASE`, `ddeLink`, `oleLink`, `externalBook`, `WEBSERVICE()`) must never invoke DDE/COM; viewers render cached text and values only.

## Viewer checklist

- Detect OLE CFBF magic bytes (`D0CF11E0A1B11AE1`) before ZIP decompression so encrypted OOXML files report cleanly, while rendering edit-protected (`w:documentProtection`, `sheetProtection`, `p:modifyVerifier`) XML directly.
- Reject ZIP entry names containing leading `/`, backslashes `\`, empty segments, or `.` / `..`, disable XML DTD/XXE, and bound inflated sizes.
- Block `TargetMode="External"` network/UNC fetches and DDE/COM evaluation by default, and skip `vbaProject.bin` and `/_xmlsignatures/*`.
