---
id: "ovba/project-storage-compression"
title: "MS-OVBA VBA project storage, LZ77 compression, and digital signatures"
format: "shared"
elements: ["vbaProject.bin","_VBA_PROJECT","dir","PROJECT","PROJECTwm","PROJECTlk","VBA storage","DigitalSignature","DigitalSignatureExt","DigitalSignatureEx"]
facts: ["ovba.proj.storageHierarchy","ovba.proj.vbaStorageAndVbaProjectStream","ovba.proj.dirStreamTlvFraming","ovba.proj.dirFixedSizeExceptions","ovba.proj.projectInformationRecords","ovba.proj.projectReferenceRecords","ovba.proj.projectModuleRecords","ovba.proj.moduleTypeAndFlagRecords","ovba.proj.lz77ContainerAndChunkHeader","ovba.proj.lz77TokenSequenceCopyToken","ovba.proj.moduleStreamOffsetSplit","ovba.proj.projectAndProjectwmStreams","ovba.proj.designKeyStreamAndDesignerStorages","ovba.proj.protectionObfuscation","ovba.proj.digitalSignatureStreamVariants","ovba.proj.contentHashNormalization","ovba.proj.staticViewerSecurityPosture","ovba.proj.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# MS-OVBA VBA project storage, LZ77 compression, and digital signatures

**What a viewer does with it:** inventory a `vbaProject.bin` compound file without running any code, decode the compressed `dir` and module streams, split each module at its declared offset, and report macro presence, auto-execution entry points, stomping mismatches and signature status. The container itself follows the [MS-CFB binary layout](ole2-cfb-binary-layout.md) page; this page covers what sits inside it.

## Storage hierarchy

A `vbaProject.bin` is a compound file whose root holds `PROJECT` and `PROJECTwm`, plus optional `PROJECTlk` design-time key data and up to three digital-signature streams named with a leading `\u0005` (`DigitalSignature`, `DigitalSignatureExt`, `DigitalSignatureEx`). A `VBA` storage holds `_VBA_PROJECT`, the `dir` stream, one stream per module, and `__SRP_*` performance-cache streams. Each UserForm or designer module adds a child storage named after it, containing `f`, `o` and `x` designer streams.

## The _VBA_PROJECT stream

The stream opens with a fixed 7-byte header: `Reserved1` (uint16, `0x61CC`), `Version` (uint16), `Reserved2` (one byte, `0x00`), and `Reserved3` (uint16). Anything after the header is a host-specific performance cache, not source material. A wrong `Reserved1` marks the stream as corrupt or not VBA at all.

## The dir stream as TLV records

After LZ77 decompression (below), the `dir` stream is a sequence of records, each framed as `Id` (uint16), `Size` (uint32), and `Data[Size]`. The sections run in order: `PROJECTINFORMATION`, `PROJECTREFERENCES`, then `PROJECTMODULES`, and the sequence ends with a record whose `Id` is `0x0010`. Unknown records can be skipped by size, which keeps the parser resilient to host additions.

Three record families break the generic framing:

- `PROJECTVERSION` (`Id 0x0009`) carries a fixed `Size` of 4 that does not describe the payload. The 6-byte payload is `VersionMajor` (uint32) followed by `VersionMinor` (uint16).
- Several strings appear as paired MBCS and Unicode records. `MODULESTREAMNAME` uses `0x001A` for the MBCS form and `0x0032` for UTF-16LE; `PROJECTDOCSTRING` uses `0x0005` and `0x0040`.
- Parsers must read the fixed payloads rather than trusting `Size` for these records.

## PROJECTINFORMATION records

`PROJECTSYSKIND` (`0x0001`) names the target platform: `0` Win16, `1` Win32, `2` Mac, `3` Win64. `PROJECTLCID` (`0x0002`) and `PROJECTLCIDINVOKE` (`0x0014`) carry locale identifiers. `PROJECTCODEPAGE` (`0x0003`) is the most important: it decides how every MBCS string and every module's source bytes decode, so it must be read first. `PROJECTNAME` (`0x0004`), `PROJECTHELPCONTEXT` (`0x0007`), `PROJECTLIBFLAGS` (`0x0008`), and `PROJECTCOMPATVERSION` (`0x004A`) follow. `PROJECTCONSTANTS` (`0x000C`, with its Unicode counterpart at `0x003C`) is a conditional constant string.

## PROJECTREFERENCES records

Each reference begins with `REFERENCENAME` (`0x0016`, Unicode counterpart `0x003E`). `REFERENCEREGISTERED` (`0x000D`) names a registered library by GUID and path, and `REFERENCEPROJECT` (`0x000E`) points at another VBA project. `REFERENCECONTROL` (`0x002F`) is a control reference, with `REFERENCEORIGINAL` (`0x0033`) recording the original library identity. Listing these lets a viewer flag unexpected library paths without loading them.

## PROJECTMODULES and per-module records

`PROJECTMODULES` (`0x000F`) opens the module section and `PROJECTCOOKIE` (`0x0013`) carries a value that must be preserved for host compatibility. For each module, `MODULENAME` (`0x0019`, Unicode `0x0047`) gives the display name, `MODULESTREAMNAME` (`0x001A`, Unicode `0x0032`) gives the stream name, and `MODULEOFFSET` (`0x0031`) gives the byte offset of the compressed source inside that stream. `MODULETERMINATOR` (`0x002B`) closes the entry.

`MODULETYPE` (`0x0021`) marks a procedural (standard) module, while `0x0022` marks a document, class or designer module. Document and class modules can host event handlers, which is why their type matters for auto-execution analysis. `MODULEREADONLY` (`0x0025`) and `MODULEPRIVATE` (`0x0028`) are flags; `MODULEDOCSTRING` (`0x001C`, Unicode `0x0048`) and `MODULEHELPCONTEXT` (`0x001E`) are descriptive.

## LZ77 container and chunk framing

A compressed container begins with the signature byte `0x01`. It is a sequence of chunks, each opened by a 16-bit little-endian header. Bits 0 through 11 hold the chunk size minus 3, bits 12 through 14 are the fixed pattern `0b011`, and bit 15 is the chunk flag: `0` means the chunk is stored raw as 4096 uncompressed bytes, and `1` means it is LZ77 compressed. A decompressed chunk never exceeds 4096 bytes, and only the final chunk may be shorter.

## LZ77 token sequence and CopyToken decoding

Each chunk is a series of flag bytes, each governing the next eight tokens, read least significant bit first. A `0` bit means one literal byte follows. A `1` bit means a two-byte little-endian `CopyToken` follows.

The split between length and offset bits is dynamic. `BitCount` is the larger of 4 and the ceiling of log2 of the current decompressed offset within the chunk. `LengthMask` is `0xFFFF` shifted right by `BitCount`, and `OffsetMask` is its complement within 16 bits. The copy then has `Length = (CopyToken AND LengthMask) + 3` and `Offset = ((CopyToken AND OffsetMask) >> (16 - BitCount)) + 1`.

When `Length` is larger than `Offset`, the source overlaps the destination, and the copy must proceed one byte at a time. This is how run-length runs of a repeated character are produced. A bulk copy decodes such runs incorrectly, and a fixed bit split corrupts any chunk whose offset crosses a width boundary.

## Module streams and the MODULEOFFSET split

Each module stream is split at `MODULEOFFSET`. Bytes before it hold a host-specific p-code `PerformanceCache`, which is an execution artifact rather than source. Bytes from the offset to the end hold an LZ77 container whose decompressed content is the VBA source, decoded with `PROJECTCODEPAGE`. A viewer that decodes both regions can compare them; a mismatch between the cached p-code and the decompressed source is the signature of stomping, where the visible source was changed without updating the compiled form.

## PROJECT and PROJECTwm

`PROJECT` is MBCS text in an INI-like layout. Its keys include `ID`, `Document`, `Module`, `Class`, `Package`, `BaseClass`, `Name`, `HelpContextID`, and `VersionCompatible32`, plus optional protection keys and a `[Workspace]` section. The `Module`, `Class`, `Document` and `Package` keys name modules by the stream name used in `dir`.

`PROJECTwm` is a list of name pairs. Each pair is an MBCS module name and a null, then its UTF-16LE counterpart, and the list ends with a double null. It maps display names to stream names and is useful when `dir` is damaged.

## Design-time key stream and designer storages

`PROJECTlk` is an optional root stream with a version field, an entry count, and one entry per ActiveX or design-time control, each a CLSID followed by a key string. It configures design-time host behavior and carries no executable VBA source, but it does enumerate the controls the project depends on. Designer storages hold `f` (form properties), `o` (object properties) and `x` (extended properties). A viewer can report these dependencies without instantiating any control.

## Project protection fields

`CMG`, `DPB` and `GC` in `PROJECT` are hexadecimal strings that record the editor's protection state. They are obfuscated with a seed-based XOR scheme. The scheme is an interface lock that discourages casual viewing, not encryption: anyone holding the file can recover the state. A viewer should report that the project is protected without presenting the lock as a barrier to reading the content.

## Digital signature streams

`\u0005DigitalSignature` carries a PKCS#7 signature over the v1 content hash. `\u0005DigitalSignatureExt` carries one over the v2 agile content hash, and `\u0005DigitalSignatureEx` over the v3 content hash. Each wraps an Authenticode-style `SpcIndirectDataContent` value that names the digest algorithm and the digest bytes. The stream name identifies which hash generation the viewer must recompute.

## Content hash generations

Version 1 normalizes module source by excluding lines that begin with the `Attribute VB_` prefix and hashes the remaining text, leaving designer data and project-level streams outside the hash. Version 2 adds the agile digest and designer storage data to the covered set. Version 3 frames `PROJECT`, `dir`, module and designer data together before hashing, so a module cannot be swapped or concatenated without changing the digest. A successful v1 check therefore does not prove that `dir` or designer data is unchanged; the viewer should report which generation it validated.

## Static viewer security posture

A static viewer never runs VBA source, never interprets p-code, and never instantiates controls listed in `PROJECTlk`. It should report:

- **Presence and inventory:** whether a VBA storage exists and how many modules it holds, grouped by `MODULETYPE`.
- **Auto-execution entry points:** procedural or document modules that define `AutoOpen`, `AutoClose`, `AutoExec`, `Auto_Open`, `Document_Open`, `Document_Close`, `Workbook_Open`, or `Workbook_Close`.
- **Stomping:** any module whose p-code region disagrees with its decompressed source.
- **Signature status:** whether a signature stream exists, which generation it is, and whether the recomputed hash matches.

## Viewer checklist

- Enumerate the root and VBA storages before decompressing anything; a missing mandatory stream marks the project as malformed.
- Validate `_VBA_PROJECT` `Reserved1` as `0x61CC` and skip the trailing performance cache.
- Decode `dir` as TLV records, apply the `PROJECTVERSION` and paired-record exceptions, and stop at the `0x0010` terminator.
- Read `PROJECTCODEPAGE` before decoding any MBCS string or module source.
- Decompress LZ77 chunks with the dynamic bit split, copy overlapping runs byte by byte, and bound each chunk to 4096 bytes.
- Split each module at `MODULEOFFSET` and report any mismatch between p-code and decompressed source.
- Report macro presence, auto-execution entry points, protection as an interface lock, and the signature generation with its result, without executing any VBA or p-code.
