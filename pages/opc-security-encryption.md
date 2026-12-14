---
id: "opc/security-encryption"
title: "OOXML container encryption, path traversal safety, external links, and macros"
format: "OOXML OPC"
elements: ["EncryptionInfo","EncryptedPackage","TargetMode","vbaProject.bin"]
facts: ["opc.security.oleEncryption","opc.security.zipTraversal","opc.security.externalRels","opc.security.macros","opc.security.viewer","opc.security.cfbAgileVsStandard","opc.security.wmlProtection","opc.security.xmlDigitalSignatures","opc.security.macroContentTypes","opc.security.ddeAndFieldVectors","opc.security.externalVectorsAndXmlSafety"]
tests: ["corpus/docx/alloy-traversal-part.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML container encryption and safety checks

**What a viewer does with it:** inspect container magic bytes for OLE CFBF `EncryptionInfo`/`EncryptedPackage`, reject unsafe ZIP/relationship paths (`..`, `\`, leading `/`), block `TargetMode="External"` fetches by default, and ignore `vbaProject.bin`.

## Container encryption vs edit protection

Password-protected OOXML files start with the OLE CFBF header (`D0 CF 11 E0 A1 B1 1A E1`) rather than plaintext ZIP headers. Inside, `EncryptionInfo` distinguishes **Standard** encryption (`VersionMinor = 2`, binary header using AES-ECB + SHA-1), **Extensible** (`VersionMinor = 3`), and **Agile** (`Version 4.4`, XML key descriptor with segmented AES-CBC), while `EncryptedPackage` prefixes ciphertext with an 8-byte little-endian `uint64` plaintext length.

By contrast, `w:documentProtection` and `w:writeProtection` inside `/word/settings.xml` are non-cryptographic UI locks (`readOnly`, `comments`, `trackedChanges`, `forms` gated by `@w:enforcement` plus salted hash verifiers). Package XML stays plaintext, so viewers render directly without prompting.

## Digital signatures and macro content types

Signed packages declare `/_xmlsignatures/origin.sigs` via `/_rels/.rels` (relationship suffix `/digital-signature/origin`) linking to XML-DSig parts (`/_xmlsignatures/sig*.xml`). Viewers skip these non-visual parts during layout.

Macro-enabled `.docm`, `.xlsm`, and `.pptm` files override the main document part with `macroEnabled.main+xml` MIME suffixes (under `application/vnd.ms-*`) and attach `vbaProject.bin` (`ms-office.vbaProject`) plus optional `vbaData.xml`. Read-only viewers render the XML body normally and ignore VBA binaries.

## ZIP traversal, external links, DDE, and XML safety

Plaintext OPC ZIP readers must still reject malformed entries such as `../escape.xml` or backslash paths before part resolution (illustrated in [encryption.als](../formal/alloy/encryption.als)), and enforce decompression size/ratio quotas alongside disabling XML `DOCTYPE`/XXE entities.

External targets on `attachedTemplate`, `subDocument`, `frame`, `a:blip/@r:link`, and `externalLinkPath` must stay blocked without explicit opt-in, and DDE/field constructs (`DDE`, `DDEAUTO`, `INCLUDETEXT`, `INCLUDEPICTURE`, `ddeLink`, `oleLink`) must only display cached text/values rather than invoking external hosts.

- Sniff CFBF magic before ZIP central directory parsing, and ignore `w:documentProtection` / `_xmlsignatures/*` during rendering.
- Validate every ZIP entry name against traversal segments and bound inflated byte counts with XXE disabled.
- Block `TargetMode="External"` fetches and DDE/COM execution by default, and skip `vbaProject.bin`.
