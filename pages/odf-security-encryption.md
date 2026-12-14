---
id: "odf/security-encryption"
title: "ODF manifest encryption, external URI policies, path safety, and scripts"
format: "ODF 1.4 Packaging"
elements: ["manifest:encryption-data","manifest:key-derivation","xlink:href","office:event-listeners"]
facts: ["odf.security.manifestEncryption","odf.security.externalXlink","odf.security.macros","odf.security.viewer","odf.security.cipherAlgorithms","odf.security.keyDerivation","odf.security.startKeyAndChecksum","odf.security.unencryptedStreams","odf.security.digitalSignatures","odf.security.editProtectionHashes"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF encryption, external links, and scripts

**What a viewer does with it:** inspect `META-INF/manifest.xml` for `<manifest:encryption-data>`, sanitize archive entry paths, block remote `xlink:href` targets without user consent, and skip `Basic/` / `Scripts/` payloads.

## Manifest encryption metadata and cipher pipeline

Unlike OLE-wrapped encrypted OOXML files, encrypted ODF packages stay valid ZIP containers whose `mimetype` and `META-INF/manifest.xml` remain readable so viewers can inspect per-stream cipher parameters before reading `content.xml`, `styles.xml`, or `settings.xml`. `meta.xml` is typically encrypted in modern writers but may remain plaintext depending on producer settings, while `Thumbnails/thumbnail.png` is omitted on encrypted documents; always check `manifest:encryption-data` per entry rather than guessing by filename.

Each encrypted entry records its uncompressed size on `manifest:file-entry/@manifest:size` and encrypts DEFLATE-compressed bytes (so decryption runs before raw DEFLATE inflation). `manifest:algorithm` selects legacy Blowfish CFB (128-bit, 8-byte IV), ODF 1.2+ `aes256-cbc` (using XML Encryption 1.0 + 16-byte `manifest:initialisation-vector`), or ODF 1.4 `aes256-gcm` AEAD (XML Encryption 1.1, 12-byte IV, 16-byte authentication tag).

`manifest:start-key-generation` hashes the UTF-8 passphrase into a start key (defaulting to SHA-1 when omitted, or SHA-256 via `manifest:start-key-generation-name`), which `manifest:key-derivation` stretches with PBKDF2-HMAC-SHA1 (`manifest:iteration-count`) or ODF 1.4 `argon2id` (`loext:argon2id` / `loext:argon2-args` in LibreOffice 7.x). Non-AEAD streams verify the password via `manifest:checksum` (`sha256-1k`, `SHA1/1K`, or `sha256`) over the first decrypted compressed bytes; AES-GCM omits `manifest:checksum` and relies on tag verification.

## Digital signatures and edit protection

Signed ODF archives store `dsig:document-signatures` (`ds:Signature` XML-DSig elements) in `META-INF/documentsignatures.xml` and `META-INF/macrosignatures.xml`; viewers skip them during layout.

Section and spreadsheet locks (`text:protected`, `text:protection-key`, `table:protected`, `table:protection-key`, plus `text:protection-key-digest-algorithm` defaulting to SHA-1) protect plaintext XML against accidental edits rather than encrypting content, so viewers render locked regions directly.

## Safe paths and fetch policies

Readers must apply strict ZIP path checks, keep remote `xlink:href` links blocked by default, and ignore `Basic/`, `Scripts/`, and `office:event-listeners`.

- Inspect `manifest:encryption-data` per file entry, decrypting before raw DEFLATE decompression.
- Render `text:protected` / `table:protected` regions directly and skip `META-INF/documentsignatures.xml`.
- Reject backslash or `..` traversal ZIP names and keep external `xlink:href` fetching opt-in only.
