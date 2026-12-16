---
id: "iwork/container-iwa-framing"
title: "iWork Modern Container Layout, IWA Snappy Framing, and Encryption Handling"
format: "iwork"
elements: ["ArchiveInfo","MessageInfo","TSP.Reference","TSP.DataReference","PackageMetadata","Index.zip","Document.iwa","Properties.plist","preview.jpg"]
facts: ["iwork.iwa.containerZipVsBundle","iwork.iwa.flatIndexVsNestedIndexZip","iwork.iwa.eraClassification","iwork.iwa.fourByteSnappyChunkHeader","iwork.iwa.rawSnappyBlockDecoding","iwork.iwa.archiveInfoVarintFraming","iwork.iwa.messageInfoDispatch","iwork.iwa.rootArchiveAndCoreFiles","iwork.iwa.tspObjectReferenceGraph","iwork.iwa.dataMediaDeduplication","iwork.iwa.metadataPlists","iwork.iwa.previewImageFallbacks","iwork.iwa.encryptionIndicators","iwork.iwa.unknownFieldDurability","iwork.iwa.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# iWork Modern Container Layout, IWA Snappy Framing, and Encryption Handling

**What a viewer does with it:** open a `.pages`, `.numbers`, or `.key` outer wrapper, classify the package era, walk `Index/` (including optional nested `Index.zip`), decode `.iwa` Snappy-framed protobuf archives, resolve cross-archive and media references through `Metadata.iwa`, and degrade gracefully to embedded previews or encryption messaging when full decode is impossible.

## Outer container and Index layout

Modern iWork files arrive either as a single ZIP archive (typical for cross-platform exchange) or as a macOS directory bundle, but both expose the same logical tree: `Index/` for serialized archives, `Data/` for binary blobs, and `Metadata/` for plist sidecars. Inside the outer ZIP, most current samples place `.iwa` members directly under `Index/`; a smaller set nests the same members inside an inner `Index.zip`, which forces a second unzip pass before any Snappy work begins.

Era detection is structural: `Index/*.iwa` or `Index.zip` means the post-2013 IWA/protobuf stack; `index.xml` or `index.apxl` signals the older XML index generation; `.iwph`, `IwEncrypt`, or ciphertext that breaks Snappy framing indicates password protection rather than a missing codec.

## IWA byte framing and archive stream

Each `.iwa` file is a concatenation of chunks prefixed by four bytes: type in byte 0, 24-bit little-endian payload length in bytes 1–3. Type `0x00` wraps a **raw** Snappy block (not the standard framed Snappy stream with `0xff` headers and checksum words). The block opens with a base-128 varint uncompressed length, then tag bytes where `tag & 3` selects literal (`0`), 1-byte-offset copy (`1`), 2-byte-offset copy (`2`), or 4-byte-offset copy (`3`).

Decompressed bytes form a sequence of `ArchiveInfo` frames: leading varint `archiveInfoLen`, `archiveInfoLen` bytes of `ArchiveInfo` (field `1` = `uint64` archive id, field `2` = repeated `MessageInfo`), then the concatenated protobuf payloads for each listed message. Every `MessageInfo` carries field `1` = `uint32` type id, field `2` = repeated `uint32` version, and field `3` = `uint64` length for the following raw message bytes—advance strictly by those lengths to stay synchronized when type ids are unknown.

## Object graph, media, and sidecar metadata

`Index/Document.iwa` (archive id `1` in surveyed files) is the usual document root, accompanied by `Metadata.iwa`, `DocumentMetadata.iwa`, `DocumentStylesheet.iwa`, `AnnotationAuthorStorage.iwa`, `CalculationEngine.iwa`, and `ViewState.iwa`. Cross-archive pointers use `TSP.Reference` `uint64` identifiers resolved through tables in `Index/Metadata.iwa` (`PackageMetadata` maps ids to `.iwa` filenames). Raster, audio, and video bytes sit in `Data/` under hashed filenames; `TSP.DataReference` `data_id` keys tie document messages to those paths via the same metadata index.

`Metadata/Properties.plist` (XML or binary) exposes high-level keys such as `fileFormatVersion`, `documentIdentifier`, and `hasPassword`; `Metadata/BuildVersionHistory.plist` lists iWork build strings from each save. These plists complement—not replace—the IWA streams for version and encryption hints.

## Previews, encryption, and forward-compatible parsing

Most modern packages embed `preview.jpg`, `preview-web.jpg`, and/or `preview-micro.jpg` at the package root (legacy XML-era files prefer `QuickLook/Thumbnail.jpg` or `QuickLook/Preview.pdf`). When protobuf types or versions cannot be interpreted, showing those assets preserves a useful read-only experience.

Encrypted modern files may ship non-`0x00` chunk types, invalid Snappy inside `Index/*.iwa`, or unreadable inner `Index.zip` bytes, sometimes alongside `.iwph` or `IwEncrypt` markers. Parsers should surface encryption cleanly instead of faulting on random ciphertext.

Because Apple evolves internal protobuf schemas without a public contract, durable readers skip unknown tags by wire type (`0` varint, `1` 64-bit, `2` length-delimited, `5` 32-bit) and treat unfamiliar `MessageInfo.type` values as opaque length-bounded slices.

## Viewer checklist

- Normalize ZIP versus bundle wrappers, then detect nested `Index.zip` before listing `Index/*.iwa`.
- Require chunk type `0x00` prior to Snappy decode; cap uncompressed sizes against zip/snappy expansion attacks.
- Walk `ArchiveInfo` frames with varint lengths; honor every `MessageInfo.length` when slicing payloads.
- Resolve `TSP.Reference` and `TSP.DataReference` through `Index/Metadata.iwa` before loading companion archives or `Data/` blobs.
- On encryption or unsupported versions, prefer root `preview*.jpg` or legacy QuickLook PDF/JPEG assets over hard failure.