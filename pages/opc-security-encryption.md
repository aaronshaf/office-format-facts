---
id: "opc/security-encryption"
title: "OOXML container encryption, path traversal safety, external links, and macros"
format: "OOXML OPC"
elements: ["EncryptionInfo","EncryptedPackage","TargetMode","vbaProject.bin"]
facts: ["opc.security.oleEncryption","opc.security.zipTraversal","opc.security.externalRels","opc.security.macros","opc.security.viewer"]
tests: ["corpus/docx/alloy-traversal-part.docx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML container encryption and safety checks

**What a viewer does with it:** inspect container magic bytes for OLE CFBF `EncryptionInfo`/`EncryptedPackage`, reject unsafe ZIP/relationship paths (`..`, `\`, leading `/`), block `TargetMode="External"` fetches by default, and ignore `vbaProject.bin`.

## Container encryption vs ZIP traversal

Password-protected OOXML files use an OLE Compound File envelope rather than plaintext ZIP headers. Plaintext OPC ZIP readers must still reject malformed entries such as `../escape.xml` or backslash paths before part resolution (illustrated in [encryption.als](../formal/alloy/encryption.als)).

## External links and macros

External relationship targets remain blocked without explicit user consent to avoid silent network calls. Macro parts (`vbaProject.bin`) are non-visual and never executed.

- Sniff container magic before ZIP central directory parsing.
- Validate every ZIP entry name against traversal segments.
- Block `TargetMode="External"` network resolution by default.
