---
id: "odf/security-encryption"
title: "ODF manifest encryption, external URI policies, path safety, and scripts"
format: "ODF 1.4 Packaging"
elements: ["manifest:encryption-data","manifest:key-derivation","xlink:href","office:event-listeners"]
facts: ["odf.security.manifestEncryption","odf.security.externalXlink","odf.security.macros","odf.security.viewer"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF encryption, external links, and scripts

**What a viewer does with it:** inspect `META-INF/manifest.xml` for `<manifest:encryption-data>`, sanitize archive entry paths, block remote `xlink:href` targets without user consent, and skip `Basic/` / `Scripts/` payloads.

## Manifest encryption metadata

Unlike OLE-wrapped encrypted OOXML files, encrypted ODF packages stay valid ZIP containers whose `mimetype` and `META-INF/manifest.xml` remain readable so viewers can detect cipher parameters before inflating streams.

## Safe paths and fetch policies

Readers must apply strict ZIP path checks and keep remote `xlink:href` links blocked by default.

- Inspect `manifest:encryption-data` before inflating XML streams.
- Reject backslash or `..` traversal ZIP names.
- Keep external `xlink:href` fetching opt-in only.
