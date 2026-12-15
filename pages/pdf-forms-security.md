---
id: "pdf/forms-security"
title: "PDF interactive AcroForms, NeedAppearances deprecation, encryption handlers, and R6 AES-256"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["/AcroForm","/Fields","/FT","/Ff","/NeedAppearances","/DA","/Type /Sig","/Encrypt","/Filter /Standard","/Perms","/CF"]
facts: ["pdf.forms.acroFormRootAndNeedAppearances","pdf.forms.fieldHierarchyAndInheritance","pdf.forms.tuAccessibleLabel","pdf.forms.fieldTypesAndCommonFlags","pdf.forms.buttonTextChoiceSemantics","pdf.forms.defaultAppearanceSynthesis","pdf.forms.digitalSignatures","pdf.security.encryptTrailerAndScope","pdf.security.standardHandlerVersions","pdf.security.r6Aes256KeyDerivation","pdf.security.permissionsAndPermsBlock","pdf.security.emptyUserPasswordOpen","pdf.security.cryptFilters","pdf.security.viewer"]
tests: ["corpus/pdf/d09-forms-security.pdf","corpus/pdf/alloy-pdf-invalid-encrypt.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF interactive forms, signatures, and encryption

**What a viewer does with it:** inherit AcroForm field values and `/DA` strings up `/Parent` chains, display `/Widget /AP /N` (synthesizing legacy `/NeedAppearances true` text appearances), fail cleanly on invalid `/Encrypt` tuples, test empty user passwords silently, and decrypt objects via `V <= 4` MD5 diversification or `R=6` Algorithm 2.B AES-256.

## AcroForm hierarchy, field flags, and `NeedAppearances` deprecation

`/Root /AcroForm` lists top-level `/Fields` alongside `/NeedAppearances` (`false` default), `/SigFlags` (`0` default: bit 1 `SignaturesExist`, bit 2 `AppendOnly`), `/DR`, `/DA`, and `/Q` (`0` left default, `1` center, `2` right). **PDF 2.0 deprecates `/NeedAppearances`**—mandating explicit `/AP /N` on every visible widget—and **deprecates `/XFA`**.

Fields link via `/Parent` and `/Kids`, joining `/T` components with `.` (`0x2E`) into fully qualified names (`corpus/pdf/d09-forms-security.pdf` defines `SampleField`). Inheritable keys (`/FT`, `/Ff`, `/V`, `/DV`, `/DA`, `/Q`, `/Opt`, `/MaxLen`) walk upward through `/Parent`, with `/DA` and `/Q` falling back to `/AcroForm`. For assistive technologies, `/TU` (user-visible alternate description, inheritable upward via `/Parent` when omitted on a terminal widget) is the authoritative accessible label, taking precedence over `/Contents` and `/T`. Terminal `/FT` types are `/Btn`, `/Tx`, `/Ch`, and `/Sig`, sharing common 1-based `/Ff` bits: `ReadOnly` (1), `Required` (2), and `NoExport` (3).

- **`/Btn` (buttons):** bit 17 `Pushbutton` (stateless), bit 16 `Radio` (with bit 15 `NoToggleToOff` and bit 26 `RadiosInUnison`), or checkbox matching `/V` and widget `/AS` against `/AP /N` keys (`/Off` when unchecked).
- **`/Tx` (text):** `Multiline` (13), `Password` (14), `FileSelect` (21), `DoNotScroll` (24), `Comb` (25, divides `/Rect` into `/MaxLen` cells when `Multiline`/`Password`/`FileSelect` are clear), and `RichText` (26, deprecated in PDF 2.0).
- **`/Ch` (choice):** `Combo` (18), `Edit` (19), `MultiSelect` (22, with `/I` 0-based indices), and `/Opt` strings or `[export display]` pairs.

When synthesizing variable-text appearances inside `/Tx BMC ... EMC`, `/DA` supplies `/FontName size Tf` (looked up in `/DR -> /AcroForm /DR`; `size == 0` auto-scales to widget height) and a colour operator (`g`, `rg`, `k`), paired with widget `/MK` (`/R` rotation, `/BC`, `/BG`, `/CA`).

## Digital signatures

`/FT /Sig` fields reference a `/Type /Sig` or PDF 2.0 `/Type /DocTimeStamp` dictionary containing `/Filter`, `/SubFilter` (`/adbe.pkcs7.detached`, `/ETSI.CAdES.detached`, `/ETSI.RFC3161`; PDF 2.0 deprecates SHA-1 `/adbe.x509.rsa_sha1` and `/adbe.pkcs7.sha1`), unencrypted hex `/Contents`, and `/ByteRange [0 len1 off2 len2]` spanning revision bytes outside `<...>`. PDF 2.0 adds `/Root /DSS` (`/Certs`, `/OCSPs`, `/CRLs`, `/VRI`) and `/Perms /DocMDP` (`/P` `1..3`, default `2`).

## Encryption scope, `/CF` filters, and `R=6` AES-256

Trailer `/Encrypt` encrypts strings and streams **except** `/Encrypt` itself, trailer `/ID`, signature `/Contents`, `/Type /XRef` streams, and streams using `/Filter /Crypt` with `/DecodeParms << /Name /Identity >>`. Viewers must reject malformed `/Encrypt` tuples—unsupported `/Filter`, mismatched `(/V, /R, /Length)`, missing `/ID` under `V <= 4`, or wrong `/O`/`/U`/`/OE`/`/UE`/`/Perms` byte sizes (`corpus/pdf/alloy-pdf-invalid-encrypt.pdf`)—with a deterministic error, while silently testing empty password `""` against `/U` before prompting.

| `(/V, /R)` | Cipher & key length | PDF 2.0 status |
|---|---|---|
| `V=1, R=2` | 40-bit RC4 | Deprecated |
| `V=2, R=3` | 40..128-bit RC4 | Deprecated |
| `V=4, R=4` | 128-bit RC4 `/V2` or AES-CBC `/AESV2` via `/CF` | Deprecated |
| `V=5, R=5` | Transitional AES-256 | Deprecated |
| `V=5, R=6` | 256-bit AES-CBC `/AESV3` (`/Length 256`) | Standard |

Under `V <= 4`, `/StmF` and `/StrF` (default `/Identity`) point into `/CF` (e.g. `/StdCF`), `/EncryptMetadata` defaults to `true`, and per-object keys hash `FEK || objNum(3LE) || genNum(2LE) [|| "sAlT"]` with MD5. Under `V=5, R=6`:

- Passwords use SASLprep UTF-8 up to 127 bytes; `/O` and `/U` are 48 bytes (`32B hash || 8B valSalt || 8B keySalt`), and `/OE` and `/UE` store 32-byte AES-256-CBC (zero IV, no padding) wrapped copies of the 32-byte FEK.
- Algorithm 2.B iterates >= 64 hardening rounds (AES-128-CBC over 64 repeats of `password || K || udata` followed by SHA-256/384/512 via `sum(E[0..15]) mod 3` until `round >= 64` and `E[last] <= round - 32`). Objects encrypt directly under the 32-byte FEK with a random 16-byte IV.
- `/Perms` encrypts 16 bytes with AES-256-ECB under the FEK (`bytes 0..3` LE `/P`, `bytes 4..7` `0xFFFFFFFF`, `byte 8` `'T'/'F'`, `bytes 9..11` `'adb'`), detecting `/P` or `/EncryptMetadata` tampering. (`/P` bit 10 accessibility extraction is always allowed in PDF 2.0.)

## Viewer checklist

- Validate `/Encrypt` `(/V, /R, /Length)` and key-slot lengths strictly before decrypting, and attempt silent `""` user-password unlock prior to prompting.
- Skip decryption on `/Encrypt`, `/ID`, signature `/Contents`, `/Type /XRef`, and `/Crypt /Identity` streams.
- Separate `V <= 4` per-object MD5 diversification from `V=5, R=6` Algorithm 2.B KDF, direct FEK decryption, and `/Perms` `'adb'` verification.
- Render `/Widget /AP /N` directly (mandatory in PDF 2.0) and fall back to inherited `/FT`/`/V`/`/DA`/`/DR`/`/Q` synthesis only for legacy `/NeedAppearances true` forms.
