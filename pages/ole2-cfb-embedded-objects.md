---
id: "ole2/cfb-embedded-objects"
title: "OLE2 Compound File Binary (MS-CFB) Containers and Embedded Office Objects"
format: "ooxml"
elements: ["p:oleObj","w:object","o:OLEObject","v:imagedata","a:blip","draw:object-ole","draw:image"]
facts: ["ole2.cfb.headerMagicAndSectorVersions","ole2.cfb.fatDifatChainsAndSentinels","ole2.cfb.miniStreamAndCutoff","ole2.cfb.directoryEntryRedBlackTree","ole2.cfb.ooxmlOleObjAndPreviewImage","ole2.cfb.odfDrawObjectOleReplacement","ole2.cfb.ole10NativeAttachmentWrapper","ole2.cfb.equationNativeMtefLegacy","ole2.cfb.embeddedLegacyOfficeStreams","ole2.cfb.chainCycleAndBoundsIntegrity","ole2.cfb.activeOleSecurityHazards","ole2.cfb.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OLE2 Compound File Binary (MS-CFB) Containers and Embedded Objects

**What a viewer does with it:** render the paired static preview image (`v:imagedata`, `a:blip`, or ODF `ObjectReplacements` `<draw:image>`) inside the frame, inspect CFB headers and chains safely with strict bounds/cycle checks when read-only decoding is needed, and never invoke OS COM/ActiveX servers or external link monikers.

## CFB binary structure, sector chains, and directory tree

An OLE2 Compound File Binary stream starts with the 8-byte signature `D0 CF 11 E0 A1 B1 1A E1` and little-endian byte order `0xFFFE`. Major Version `3` selects `512`-byte sectors (`SectorShift = 9`) and `64`-byte mini-sectors with 32-bit stream sizes up to `2 GB`, whereas Major Version `4` selects `4096`-byte sectors (`SectorShift = 12`), 64-bit stream sizes, and zero-pads the 512-byte header out to 4096 bytes.

Allocation uses three linked layers:

- **DIFAT and FAT:** The header lists up to 109 initial FAT sector indices (`0x4C..0x1FF`), chaining any overflow through dedicated DIFAT sectors. FAT arrays map each sector index along a singly-linked chain terminated by `ENDOFCHAIN = 0xFFFFFFFE`, alongside `FREESECT = 0xFFFFFFFF`, `FATSECT = 0xFFFFFFFD`, `DIFSECT = 0xFFFFFFFC`, and `MAXREGSECT = 0xFFFFFFFA`.
- **MiniStream and MiniFAT:** Streams strictly smaller than `MiniStreamCutoffSize` (`4096` bytes) reside inside the `Root Entry` MiniStream, addressed in `64`-byte mini-sectors chained via MiniFAT; streams `>= 4096` bytes use standard FAT chains.
- **Directory entries:** Fixed `128`-byte records store a UTF-16LE name (max 32 code units including null terminator), `ObjectType` (`0x01` storage, `0x02` stream, `0x05` `Root Entry` at slot `0`), red-black sibling/child pointers (`NOSTREAM = 0xFFFFFFFF`, ordered by name length then case-insensitive UTF-16 code unit), a `16`-byte `CLSID`, `StartingSectorLocation`, and `StreamSize`.

Defensively written parsers validate all sector indices against container file length, track visited indices to reject FAT/DIFAT/directory cycles, and clamp `StreamSize` (32-bit masked in v3) to available chain bytes.

## OOXML and ODF embedding + paired preview graphics

OOXML documents bind embedded objects to `embeddings/oleObjectN.bin` parts via `@r:id`, `@progId`, and `@showAsIcon` (or `DrawAspect="Icon"`) on `p:oleObj` (PresentationML, often inside `mc:AlternateContent`), `w:object`/`o:OLEObject` (WordprocessingML), and worksheet `oleObject` (SpreadsheetML), paired with static `p:pic`/`a:blip` or VML `v:imagedata` preview graphics.

ODF stores raw CFB streams at `./Object N` inside `<draw:frame>/<draw:object-ole xlink:href="./Object N" draw:class-id="..."/>` (listed in `META-INF/manifest.xml`), immediately paired inside the same `<draw:frame>` with a fallback `<draw:image xlink:href="./ObjectReplacements/Object N"/>` preview graphic.

## Common inner CFB stream payloads

- **Packaged attachments (`\x01Ole10Native`):** `ProgID="Package"` containers wrap arbitrary embedded files (PDFs, ZIPs, spreadsheets, binaries) alongside `\x01CompObj` with a 4-byte total size, `0x0002` flags, null-terminated label/paths, 4-byte payload length, and raw attachment bytes.
- **Legacy equations (`Equation Native`):** `Equation.3` (Equation Editor 3.0 / MathType) embeds a 28-byte `EQNOLEFILEHDR` (`cbHdr = 28`) followed by MTEF v3/v5 math records alongside a host WMF/EMF preview.
- **Embedded legacy Office documents:** Embedded binary workbooks, documents, and decks appear under root streams `Workbook` (or `Book`), `WordDocument` (`0Table`/`1Table`, `Data`), and `PowerPoint Document` (`Current User`), often accompanied by `\x05SummaryInformation`.

## Security hazards and viewer checklist

Active OLE activation carries severe risks: launching `CLSID`/`@progId` OS COM or ActiveX servers (including legacy `EQNEDT32.EXE` handlers), resolving `\x01Ole` external link monikers or UNC paths (NTLM/SMB credential disclosure and SSRF), and auto-opening `\x01Ole10Native` executables.

- Render the paired static preview image (`v:imagedata`, `a:blip`, `mc:Fallback`, or ODF `ObjectReplacements/Object N`) inside the host frame, respecting `@showAsIcon`.
- Never invoke OS COM/ActiveX servers, resolve remote link monikers, or auto-extract packaged attachments.
- Verify magic bytes, sector bounds, chain acyclicity, and the `4096`-byte MiniStream cutoff before inspecting any CFB stream read-only.
