---
id: "ole2/cfb-binary-layout"
title: "OLE2 Compound File Binary (MS-CFB) byte layout, sector arithmetic, and directory invariants"
format: "shared"
elements: ["CFB header","DIFAT","FAT","MiniFAT","MiniStream","Directory Entry","Root Entry","Range Lock Sector"]
facts: ["cfb.layout.headerFieldOffsets","cfb.layout.sectorNumberingAndOffsets","cfb.layout.rangeLockSectorV4","cfb.layout.fatSlotCapacityAndSentinels","cfb.layout.difatOverflowChaining","cfb.layout.miniFatAndMiniStreamAllocation","cfb.layout.zeroLengthStreamAllocation","cfb.layout.directoryEntryByteOffsets","cfb.layout.objectTypeValuesAndRootConstraints","cfb.layout.directoryNameRules","cfb.layout.redBlackTreeInvariants","cfb.layout.directorySectorPacking","cfb.layout.streamSizeVersionCompatibility","cfb.layout.timestampsAndStateBits","cfb.layout.transactionSignatureAndSlackHygiene","cfb.layout.structuralIntegrityBounds","cfb.layout.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OLE2 Compound File Binary (MS-CFB) byte layout, sector arithmetic, and directory invariants

**What a viewer does with it:** map every header field to its fixed offset, convert sector indices to file offsets with the correct header shift, walk FAT, DIFAT, MiniFAT and directory chains with sentinel-aware bounds, and parse 128-byte directory entries whose sibling tree must obey red-black ordering. This page covers the binary layout only; the overview of how CFB containers hold embedded Office objects is in [OLE2 Compound File Binary (MS-CFB) Containers and Embedded Office Objects](ole2-cfb-embedded-objects.md).

## Header byte offsets and version pairing

The header spans bytes `0x000` through `0x1FF` in both major versions. The eight-byte signature sits at `0x000` and the sixteen-byte CLSID at `0x008` is zero for ordinary containers. `MinorVersion` (`0x003E`) lives at `0x018`, `MajorVersion` (3 or 4) at `0x01A`, and `ByteOrder` (`0xFFFE`) at `0x01C`. `SectorShift` at `0x01E` must be 9 for version 3 and 12 for version 4, and `MiniSectorShift` at `0x020` is 6. Six reserved bytes follow at `0x022`.

The remaining fields are `NumberOfDirectorySectors` (`0x028`, zero in v3), `NumberOfFATSectors` (`0x02C`), `FirstDirectorySectorLocation` (`0x030`), `TransactionSignatureNumber` (`0x034`), `MiniStreamCutoffSize` (`0x038`, `0x00001000`), `FirstMiniFATSectorLocation` (`0x03C`), `NumberOfMiniFATSectors` (`0x040`), `FirstDIFATSectorLocation` (`0x044`), `NumberOfDIFATSectors` (`0x048`), and the 109-entry DIFAT array from `0x04C` that ends exactly at `0x200`.

A parser should reject any pairing other than 3 with 9 or 4 with 12 before trusting a single sector pointer.

## Sector numbering and the physical offset formula

A sector index `s` begins at physical byte offset `(s + 1) * sectorSize`. The header counts as sector `-1`, so sector 0 starts at byte 512 in version 3 and at byte 4096 in version 4. In version 4 the 512 meaningful header bytes are followed by zeros through `0xFFF` so that sector 0 falls on a 4096-byte boundary.

Forgetting the `+ 1` shift is the most common off-by-one in CFB readers: every FAT, directory and stream read lands one sector early and returns bytes that look plausible but belong to the wrong structure.

## Range Lock Sector (version 4)

The byte range starting at physical offset `0x7FFFFF00` (2^31 minus 256) is a reserved range-lock region. It is never data, FAT or directory content. Writers leave its FAT entry unallocated, and readers must not follow a chain into it. The containing sector index is `0x003FFFFE` for 512-byte sectors (`0x7FFFFE00`–`0x7FFFFFFF`) and `0x0007FFFE` for 4096-byte sectors (`0x7FFFF000`–`0x7FFFFFFF`). Only containers that grow past the 2 GB boundary reach this region, so the reservation matters most for version 4 files.

## FAT slots, sentinels, and DIFAT chaining

Each FAT sector holds 128 `uint32` slots in version 3 and 1024 in version 4. The reserved sentinels are `MAXREGSECT` (`0xFFFFFFFA`), the reserved value `0xFFFFFFFB`, `DIFSECT` (`0xFFFFFFFC`), `FATSECT` (`0xFFFFFFFD`), `ENDOFCHAIN` (`0xFFFFFFFE`), and `FREESECT` (`0xFFFFFFFF`). A sentinel is never a valid link target.

The header holds the first 109 FAT sector locations. Containers needing more FAT sectors chain DIFAT sectors. Each DIFAT sector holds 127 FAT entries in version 3 or 1023 in version 4, and its final `uint32` names the next DIFAT sector or `ENDOFCHAIN`. The chain length must equal `NumberOfDIFATSectors`, and the total FAT sector count must equal `NumberOfFATSectors`.

## MiniFAT and MiniStream

Streams whose size is below the 4096-byte cutoff live in 64-byte mini-sectors. The MiniStream is the data of the Root Entry and occupies a regular FAT chain that starts at the Root Entry's starting sector. The MiniFAT is itself a regular FAT chain that begins at `FirstMiniFATSectorLocation` and stores one `uint32` per mini-sector. Streams of 4096 bytes or more skip the MiniFAT entirely and use regular FAT chains.

A zero-length stream stores `ENDOFCHAIN` as its starting location and a size of zero. A reader should return an empty result for such an entry without consulting either FAT, because following the sentinel would treat it as a sector index.

## Directory entry layout

Each directory entry is 128 bytes. The 64-byte name buffer sits at `0x00`, and `NameLength` (bytes including the terminator) at `0x40`. `ObjectType` is at `0x42` and `ColorFlag` at `0x43`. The three tree links are `LeftSiblingID` (`0x44`), `RightSiblingID` (`0x48`), and `ChildID` (`0x4C`). The CLSID occupies `0x50` through `0x5F`, followed by `StateBits` (`0x60`), `CreationTime` (`0x64`, 8 bytes), `ModifiedTime` (`0x6C`, 8 bytes), `StartingSectorLocation` (`0x74`), and `StreamSize` (`0x78`, 8 bytes).

`ObjectType` values are `0x00` for unallocated or unknown slots, `0x01` for storages, `0x02` for streams, and `0x05` for the Root Entry. The Root Entry must occupy slot 0, carries the name `Root Entry`, and has no siblings (both sibling IDs are `NOSTREAM`). Unallocated slots keep type `0x00` and are not members of any tree.

## Names

A name is between 1 and 31 UTF-16 code units followed by a null code unit, so `NameLength` is an even value from 2 to 64 bytes. The characters `/`, `\`, `:` and `!` are not allowed. OLE and Office metadata streams may begin with a control code unit in the range `0x0001` through `0x0005`, such as the summary-information prefix, and that prefix is valid only in that leading position. Names compare as UTF-16 code units, never as UTF-8 or locale-dependent text.

## Red-black sibling tree

`ColorFlag` is `0x00` for red and `0x01` for black. The root of each storage's sibling tree is black, no red node has a red parent, and every path from the root to a missing child crosses the same number of black nodes. The comparator orders a shorter encoded name first; equal lengths compare case-insensitively on uppercase UTF-16 code units. A parser that ignores the comparator misses entries, and one that ignores the balance rules cannot detect ordering violations or cycles in malformed files.

## Directory sector packing

A 512-byte version 3 sector holds 4 entries and a 4096-byte version 4 sector holds 32. `NumberOfDirectorySectors` must be zero in version 3 and must equal the exact directory sector count in version 4. Slots after the last allocated entry are zeroed and carry type `0x00`.

## Stream size compatibility

In version 3 the stream size is capped at `0x80000000` bytes, and only the low 32 bits of the 64-bit field are meaningful; a parser masks the value. A nonzero high word in a version 3 container indicates a writer that ignored the cap. Version 4 uses the full 64-bit `StreamSize`.

## Timestamps and state bits

Timestamps are Windows `FILETIME` values: 100-nanosecond ticks since 1601-01-01 UTC. A zero value means the time is unset, so it should not be rendered as 1601. Timestamps are meaningful mainly for storages; stream entries normally carry zero. `StateBits` is an application-defined `uint32` that a reader preserves without structural interpretation.

## Transaction counter and sector slack

`TransactionSignatureNumber` is a writer-maintained counter that readers may display but must not use for structural decisions. Bytes after `StreamSize` in the final sector of a chain are ignored on read, and well-behaved writers zero them, so raw slack is not meaningful content.

## Structural integrity and defensive bounds

Cross-check `SectorShift` against `MajorVersion`, require `MiniSectorShift` of 6 and `MiniStreamCutoffSize` of 4096 before using the MiniFAT, and bound every chain walk by the physical sector count. Reject any sector index claimed by two different streams, and reject a FAT chain that revisits one of its own indices. Verify that the directory tree reaches each allocated entry at most once.

## Viewer checklist

- Validate the signature, `ByteOrder`, `MinorVersion`, and the `SectorShift`/`MajorVersion` pair before following any pointer.
- Compute sector offsets as `(index + 1) * sectorSize` and skip version 4 header padding.
- Walk DIFAT, FAT, MiniFAT and directory chains with sentinel-aware, bounded traversal.
- Parse directory entries at fixed offsets, enforce the name rules and the red-black comparator, and treat type `0x00` slots as empty.
- Mask version 3 sizes to 32 bits, short-circuit zero-length streams, and ignore bytes past `StreamSize` in the last sector.
- Never map or allocate the range-lock region at `0x7FFFFF00`.
