---
id: "pdf/encryption-cryptography"
title: "PDF encryption algorithms, crypt filters, /Perms, and R=6 key derivation"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Encrypt","V","R","O","U","OE","UE","P","Perms","EncryptMetadata","CF","CFM","StmF","StrF","EFF","Adobe.PubSec","EncryptedPayload"]
facts: ["pdf.crypto.versionRevisionMatrix","pdf.crypto.oUOeUeLengths","pdf.crypto.permissionBitPositions","pdf.crypto.permsBlockLayout","pdf.crypto.perObjectKeyDerivation","pdf.crypto.aesCbcIvAndPadding","pdf.crypto.encryptMetadataFlag","pdf.crypto.cryptFiltersAndEff","pdf.crypto.publicKeyHandler","pdf.crypto.unencryptedWrapperPdf20","pdf.crypto.exemptObjects","pdf.crypto.r6UnicodeSaslprep","pdf.crypto.r6Algorithm2A"]
tests: ["corpus/pdf/alloy-pdf-invalid-encrypt.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF encryption algorithms, crypt filters, /Perms, and R=6 key derivation

**What a viewer does with it:** dispatch `/V` and `/R` to the right cipher and key-derivation pipeline, respect per-object key derivation for `V=1..4` vs direct file-key AES-256 for `V=5`, strip AES-CBC IVs and PKCS#7 padding, avoid decrypting exempt objects or already-decrypted `ObjStm` members, and verify `/Perms` and `/P` bits.

## Security handler versions, keys, and `/Perms`

- **`/V` & `/R` matrix**: `V=1 R=2` (RC4-40), `V=2 R=3` (RC4-40..128), `V=4 R=4` (Crypt Filters RC4-128/AES-128), `V=5 R=5` (legacy AES-256), and `V=5 R=6` (ISO 32000-2 AES-256; PDF 2.0 deprecates all `V < 5`).
- **Entry lengths**: `R=2..4` uses 32-byte `/O` and `/U`; `R=5..6` uses 48-byte `/O` and `/U` (`32` hash + `8` validation salt + `8` key salt) plus 32-byte `/OE` and `/UE` wrapped file keys.
- **Permissions (`/P` & `/Perms`)**: `/P` uses 1-indexed bits (3 print, 4 modify, 5 copy, 6 annot/form, 9 fill/sign, 10 accessibility, 11 assemble, 12 high-res print). `R=5/6` authenticates `/P` and `/EncryptMetadata` inside a 16-byte AES-256-ECB `/Perms` block (`LE(/P)`, `0xFFFFFFFF`, `'T'/'F'`, `'a' 'd' 'b'`, 4 random bytes).

## Key derivation, AES-CBC framing, and exempt objects

- **Per-object keys**: `V=1..4` hashes `fileKey || objNum_3LE || genNum_2LE` (plus `'sAlT'` for AES-128) with MD5; `V=5` does **not** derive per-object keys and uses the 32-byte file key directly.
- **AES-CBC framing**: each encrypted string/stream begins with a 16-byte random IV and ends with 1–16 bytes of PKCS#7 padding (empty payloads may be 0 or 32 bytes).
- **R=6 Algorithm 2.A**: passwords are normalized via SASLprep (UTF-8, max 127 bytes) and iterated for `>= 64` rounds of AES-128-CBC + SHA-256/384/512 until the last byte of `E <= round - 32`.
- **Exempt objects**: never decrypt `/Encrypt` strings, trailer `/ID`, `/XRef` streams, `/Metadata` when `/EncryptMetadata false` (which also appends `0xFFFFFFFF` in R=4 key derivation), or individual strings inside an already-decrypted `/ObjStm`.

## Crypt filters, public-key security, and PDF 2.0 wrappers

- **Crypt filters (`/CF`)**: `/CFM` selects `/None`, `/V2`, `/AESV2`, or `/AESV3`; `/StmF`, `/StrF`, and `/EFF` control default stream, string, and embedded-file encryption.
- **Public-key & wrappers**: `/Filter /Adobe.PubSec` wraps a 20-byte seed + permissions in CMS `EnvelopedData` `/Recipients`; PDF 2.0 unencrypted wrappers place encrypted payloads in `/EmbeddedFiles` with `/AFRelationship /EncryptedPayload`.

## Viewer checklist

- Never run MD5 per-object key derivation on `V=5` AES-256 files, and never double-decrypt strings extracted from an `/ObjStm`.
- Append `0xFFFFFFFF` during R=4 MD5 key derivation whenever `/EncryptMetadata` is `false`.
- Implement the data-dependent stopping condition (`lastByte(E) <= round - 32`) in R=6 Algorithm 2.A.
- Validate `/Perms` magic bytes `'a' 'd' 'b'` and matching `/P` on `R=5/6` documents.
