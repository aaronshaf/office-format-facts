---
id: "odf/security-encryption"
title: "ODF manifest encryption, external URI policies, path safety, and scripts"
format: "ODF 1.4 Packaging"
elements: ["manifest:encryption-data","manifest:key-derivation","xlink:href","office:event-listeners"]
facts: ["odf.security.manifestEncryption","odf.security.externalXlink","odf.security.macros","odf.security.viewer","odf.security.cipherAlgorithms","odf.security.keyDerivation","odf.security.startKeyAndChecksum","odf.security.unencryptedStreams","odf.security.digitalSignatures","odf.security.editProtectionHashes","odf.security.pgpRecipientKeys"]
tests: ["corpus/odt/alloy-odf-missing-manifest.odt", "corpus/odt/alloy-odf-encrypted-mimetype.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF encryption, external links, and scripts

**What a viewer does with it:** inspect `META-INF/manifest.xml` for `<manifest:encryption-data>`, sanitize archive entry paths, block remote `xlink:href` targets without user consent, and skip `Basic/` / `Scripts/` payloads.

## Manifest encryption, ciphers, and PGP keys

Unlike OLE-wrapped encrypted OOXML files, encrypted ODF containers remain valid ZIP archives whose `mimetype` and `META-INF/manifest.xml` stay unencrypted so readers can inspect per-stream `<manifest:encryption-data>` before opening `content.xml`, `styles.xml`, or `settings.xml`. `meta.xml` is usually encrypted (though sometimes plaintext), and `Thumbnails/thumbnail.png` is omitted when encrypted; always inspect `manifest:encryption-data` per entry rather than guessing by path.

Encrypted streams record their plaintext length on `manifest:file-entry/@manifest:size`, DEFLATE-compress the payload first, encrypt the compressed bytes, and store the ZIP entry with method `STORED (0)` (so decryption precedes raw DEFLATE inflation). `<manifest:algorithm>` selects:

- **Legacy Blowfish CFB:** 128-bit key with 8-byte IV.
- **Standard AES-256 CBC (`http://www.w3.org/2001/04/xmlenc#aes256-cbc`):** 16-byte `manifest:initialisation-vector`.
- **LibreOffice Extended ODF AES-256 GCM (`http://www.w3.org/2009/xmlenc11#aes256-gcm`):** AEAD with 12-byte IV and 16-byte authentication tag.

`<manifest:start-key-generation>` hashes the passphrase to a start key—defaulting to SHA-1 (20 bytes) when omitted, or SHA-256 via `manifest:start-key-generation-name`. `<manifest:key-derivation>` (`manifest:key-derivation-name`, `manifest:salt`, `manifest:iteration-count`, `manifest:key-size` defaulting to `16` octets) stretches that start key with PBKDF2-HMAC-SHA1 (legacy iteration default `1024`) or, in LibreOffice Extended ODF packages, `loext:argon2id` parameterized by `loext:argon2-args` (iterations, memory, lanes). Non-AEAD streams verify keys via `manifest:checksum` (`SHA1/1K`, `urn:oasis:names:tc:opendocument:xmlns:manifest:1.0#sha1-1k`, `#sha256-1k`, or `xmlenc#sha256`) over decrypted compressed bytes; AES-GCM omits `manifest:checksum` because AEAD authentication checks the tag.

For PGP-encrypted packages (`manifest:key-derivation/@manifest:key-derivation-name="PGP"`), `manifest:manifest/manifest:encrypted-key` wraps the session key using `manifest:encryption-method/@manifest:PGPAlgorithm`, `manifest:keyinfo/manifest:PGPData` (base64 `manifest:PGPKeyID` and `manifest:PGPKeyPacket`), and `manifest:CipherData/manifest:CipherValue`.

## Digital signatures and edit protection

Document and macro XML-DSig blocks live in `META-INF/documentsignatures.xml` and `META-INF/macrosignatures.xml` under root `dsig:document-signatures` containing `ds:Signature` entries; viewers skip them during layout.

Section and sheet edit locks (`text:protected`, `text:protection-key`, `table:protected`, `table:protection-key`, with `*-protection-key-digest-algorithm` defaulting to SHA-1 or optional SHA-256) are UI write locks on plaintext XML, so viewers render locked sections and tables directly.

## Safe paths, remote links, and scripts

Readers must sanitize `manifest:full-path` and ZIP entry names against backslashes and `..` traversal, block remote HTTP/SMB `xlink:href` targets on images, `text:section-source`, and `table:table-source` unless user consent is granted, and ignore `Basic/`, `Scripts/`, and `office:event-listeners`.

## Viewer checklist

- Inspect `META-INF/manifest.xml` per entry for `manifest:encryption-data`, decrypting before raw DEFLATE decompression.
- Render `text:protected` / `table:protected` plaintext XML directly and ignore `META-INF/documentsignatures.xml` / `macrosignatures.xml`.
- Reject backslash or `..` traversal paths, keep remote `xlink:href` fetching opt-in only, and skip `Basic/`, `Scripts/`, and `office:event-listeners`.
