---
id: "ms-offcrypto/agile-standard"
title: "MS-OFFCRYPTO Encryption Containers: Version Dispatch, Standard, Agile, Extensible, RC4, and XOR Key Derivation"
format: "ooxml"
elements: ["EncryptionInfo","EncryptedPackage","EncryptionVersionInfo","EncryptionHeaderFlags","EncryptionHeader","EncryptionVerifier","EncryptionData","encryption","keyData","dataIntegrity","keyEncryptors","keyEncryptor","PasswordKeyEncryptor","CertificateKeyEncryptor","encryptedKey","RC4EncryptionHeader","XORObfuscation","WriteProtection"]
facts: ["offcrypto.enc.streamVersionDispatch","offcrypto.enc.headerFlagsAndLayout","offcrypto.enc.verifierLayout","offcrypto.enc.standardKeyAndVerifier","offcrypto.enc.standardEncryptedPackage","offcrypto.enc.extensibleStream","offcrypto.enc.agileDescriptorAndKeyData","offcrypto.enc.agilePasswordKeyEncryptor","offcrypto.enc.agileKeyAndIvDerivation","offcrypto.enc.agileCertificateKeyEncryptor","offcrypto.enc.agileDataIntegrity","offcrypto.enc.agileSegmentDecryption","offcrypto.enc.rc4CryptoApi","offcrypto.enc.rc4BinaryEncryption","offcrypto.enc.xorObfuscation","offcrypto.enc.writeProtection","offcrypto.enc.securityConsiderations","offcrypto.enc.constantTimeChecks"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# MS-OFFCRYPTO Encryption Containers: Version Dispatch, Standard, Agile, Extensible, RC4, and XOR Key Derivation

**What a viewer does with it:** read the version pair at the front of the `EncryptionInfo` stream, choose one of the Standard, Extensible, or Agile paths (or one of the binary-document schemes), derive keys from the password through the matching hash chain, check the password against its verifier, and only then decrypt the `EncryptedPackage` stream. Every decrypted package must pass its integrity check before the ZIP reader sees it.

## Version Dispatch and Header Flags

- **Version pair:** `EncryptionVersionInfo` is two unsigned 16-bit little-endian values, major then minor. Standard uses major 2, 3, or 4 with minor 2. Extensible uses major 3 or 4 with minor 3. Agile uses major 4 with minor 4, followed by a reserved word of `0x00000040` and an XML descriptor. The binary RC4 CryptoAPI header also uses major 2, 3, or 4 with minor 2, so the flags decide which of the two applies. The 40-bit RC4 binary header uses 1.1.
- **Flags:** `fCryptoAPI` selects the CryptoAPI family, `fAES` selects AES within the ECMA-376 family and implies `fCryptoAPI`, `fExternal` marks an extensible module (and zeroes every other header field), and `fDocProps` is clear when document properties are encrypted. Reserved and unused bits are ignored.
- **Header layout:** `Flags`, a zero `SizeExtra`, a signed `AlgID`, a signed `AlgIDHash`, `KeySize` in bits, `ProviderType`, two reserved words, and a null-terminated UTF-16 `CSPName`.
- **Algorithm values:** `AlgID` `0x6801` is RC4, `0x660E`, `0x660F`, and `0x6610` are AES-128, AES-192, and AES-256. `AlgIDHash` `0x8004` is SHA-1. Key sizes must be multiples of 8; RC4 CryptoAPI accepts 40 through 128 bits, AES accepts 128, 192, or 256.

## Verifier Layout

The `EncryptionVerifier` has a 4-byte size field fixed at 16 for ECMA-376, a 16-byte salt, a 16-byte encrypted verifier, a 4-byte `VerifierHashSize` (20 for SHA-1), and an encrypted verifier hash of 20 bytes for RC4 or 32 bytes for AES. After decryption only the first `VerifierHashSize` bytes of the hash block are meaningful.

## Standard Encryption: Key, Verifier, and Package

- **Key derivation:** the password is hashed with SHA-1 over salt plus password, then iterated 50,000 times with a 32-bit counter, then finalized with a 4-byte block number. Two 64-byte pads (`0x36` and `0x5C`) are each XORed with the final digest, hashed, and concatenated; the first `cbRequiredKeyLength` bytes (at most 40) form the key.
- **Verification:** decrypt the 16-byte verifier and its digest, hash the verifier with SHA-1, and compare the first 20 bytes. A mismatch means the password is wrong.
- **EncryptedPackage:** an 8-byte little-endian plaintext size, then ciphertext in ECB mode with the algorithm from `AlgID`. The physical stream can be longer than the declared size because of block padding, so the decrypted output is cut to the declared size. The plaintext is a compressed ZIP archive. The 4096-byte segmenting used by Agile is not specified for Standard.

## Extensible Encryption

The version is 3.3 or 4.3 and the flags carry only `fExternal`. The header's algorithm fields are zero and `CSPName` holds the module's GUID. The info string is UTF-16 beginning with U+FEFF and holds an `EncryptionData` XML element with a braced GUID `Id`, a `Url` attribute for the module, and base64 `EncryptionProviderData`. A viewer that does not host the named module cannot decrypt and should report the GUID.

## Agile Encryption: Descriptor and Key Encryptors

- **Root:** an `encryption` element containing one `keyData`, an optional `dataIntegrity` (the specification recommends including it), and one `keyEncryptors` with at least one `keyEncryptor`.
- **keyData bounds:** `saltSize` 1 to 65,536; `blockSize` an even value from 2 to 4,096; `keyBits` a multiple of 8; `hashSize` 1 to 65,536 and equal to the digest length. Cipher names include AES, RC2, DES, DESX, 3DES, and 3DES_112; RC4 must not be used. Chaining is CBC or CFB with an 8-bit window. Hashes are SHA-1, the SHA-2 family, MD5, MD4, MD2, RIPEMD-128, RIPEMD-160, or WHIRLPOOL.
- **Password key encryptor:** exactly one, with the same cipher and hash as `keyData`, a `spinCount` no greater than 10,000,000, and three base64 blobs: `encryptedVerifierHashInput`, `encryptedVerifierHashValue`, and `encryptedKeyValue`. Each blob is encrypted under a key derived with a different block key: `0xfea7d2763b4b9e79` for the verifier input, `0xd7aa0f6d3061344e` for the verifier hash, and `0x146e0be7abacd0d6` for the intermediate key. The specification's hexadecimal example of this element is in its section 3.11.
- **Certificate key encryptor (optional, zero or more):** a base64 DER certificate carrying only the public key, an `encryptedKeyValue` that wraps the intermediate key with that public key, and a `certVerifier` that is an HMAC of the certificate bytes keyed by the intermediate key. Entries whose `certVerifier` no longer matches the current intermediate key are discarded.

## Agile Key Derivation and IVs

- **Key:** SHA-family hash over salt plus password, iterated `spinCount` times with a 32-bit counter, then finalized as hash over the running digest plus the block key. If the result is shorter than the key length, it is padded with `0x36`; if longer, it is truncated.
- **IV:** when a block key is supplied, the IV is the hash of the key salt followed by that block key; otherwise it is the key salt. The IV is padded with `0x36` or truncated to the cipher block size.

## Agile Integrity and Segment Decryption

- **dataIntegrity:** recover the intermediate key, generate a random salt the size of `saltSize`, encrypt it into `encryptedHmacKey` under block key `0x5fb2ad010cb9e1f6`, compute an HMAC over the entire `EncryptedPackage` stream (including its 8-byte size prefix) keyed by that salt, and encrypt the HMAC into `encryptedHmacValue` under block key `0xa0677f02b22c8433`. Verify the HMAC over the stored bytes before trusting decrypted ZIP output.
- **Segments:** the package is encrypted in 4096-byte segments with CBC. The IV for segment *n* is derived from the key salt and *n* as a 32-bit little-endian block key. The last block is padded to `blockSize`, and the leading size field gives the true length.

## Binary-Document Schemes

- **RC4 CryptoAPI:** the header is the CryptoAPI form above with `AlgID` `0x6801`, `AlgIDHash` SHA-1, and `ProviderType` 1. The key comes from a single salted SHA-1 of salt plus password (no iteration), then SHA-1 over that digest plus a block number; a 40-bit key is zero-extended to 128 bits. The verifier and its digest are decrypted as one continuous RC4 stream, and the digest is 20 bytes.
- **Office RC4:** the header holds a salt, a 16-byte encrypted verifier, and a 16-byte encrypted MD5 hash. The key comes from MD5 of the password, a 5-byte truncation, a 336-byte buffer built from the truncated digest plus the salt, a second MD5, and a final MD5 over the truncated second digest plus the block number. The first 128 bits form the RC4 key. The 40-bit input to that final step is the main brute-force barrier.
- **XOR obfuscation:** Method 1 (Excel) uses a 16-bit verifier from a reversed-byte rotate-and-XOR pass with a fixed finishing constant, and a 16-byte array from fixed tables. Method 2 (Word) builds a 16-byte array from the password and two verifier-derived key bytes, with each byte XORed and rotated. Passwords are truncated to 15 characters, and multiple passwords can map to one key.

## Write Protection

Write protection is distinct from encryption. Word binaries store the write password in plaintext, Excel binaries store a 16-bit verifier, and PowerPoint binaries store plaintext and may also encrypt with a fixed default password when the user supplies none. ECMA-376 write protection is defined by the OOXML Part 4 settings. The ISO-style method uses a named hash over a 1-to-255-character Unicode password. None of these mechanisms is a security control, so a viewer should open write-protected files normally and treat the reservation password as having no confidentiality value.

## Security Considerations and Viewer Checklist

- Standard Encryption has no corruption detection and does not use CBC; Agile requires CBC plus an HMAC.
- Prefer SHA-2 hashes; MD2, MD4, MD5, and DES are not recommended.
- Reject or flag RC4 CryptoAPI, Office RC4, and XOR obfuscation. Their key derivations do little or no stretching, and their data can be recovered without the password.
- Cap password lengths at 255 Unicode code points, `spinCount` at 10,000,000, `saltSize` at 65,536, and `blockSize` at 4,096, so hostile values cannot exhaust time or memory.
- Compare verifier digests and HMAC values in constant time. This is a viewer hardening recommendation rather than a stated requirement.
- Verify the HMAC over the raw `EncryptedPackage` bytes before treating decrypted ZIP output as authentic.
