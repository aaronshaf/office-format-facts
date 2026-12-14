---
id: "opc/packaging"
title: "Package layout (OPC and ODF ZIP)"
format: "OOXML OPC + ODF package"
facts: ["opc.container","opc.part-name.rules","opc.content-types.override","opc.relationships","opc.docx.main","opc.odf.container","opc.odf.mimetype","opc.docProps.parts","opc.rels.targetResolution","opc.content-types.normalization","opc.odf.mimetypeZipRules","opc.odf.manifestEntries","opc.odf.xmlStreamsSplit","opc.part-name.nonDerivability","opc.interleaving.pieces"]
tests: ["corpus/docx/t01-two-plain-runs.docx","corpus/odt/t01-two-plain-runs.odt","corpus/docx/alloy-dup-relids.docx","corpus/odt/alloy-odf-missing-manifest.odt"]
written_from: "facts only (no spec text in writer context)"
---

# Package layout

**What a viewer does with it:** open the ZIP, reassemble any interleaved physical piece streams, validate part URIs and media types, follow relationships to the main document stream, then parse XML.

## OOXML (OPC)

An Office Open XML file is a ZIP archive following OPC conventions. Two roots anchor every package:

1. `[Content_Types].xml` — maps part names to MIME types via exact `Override/@PartName` entries or extension-based `Default/@Extension` entries. Matching `Override` entries win over `Default` using ASCII case-insensitive comparison. `Default` matches the suffix after the rightmost dot in the final path segment (ASCII case-insensitively); dotless basenames require an explicit `Override`. Duplicate folded `PartName` or `Extension` keys are invalid. Relationships parts are exempt from `[Content_Types].xml`, though packages commonly include a `Default` mapping for `Extension="rels"`.
2. `_rels/.rels` — package relationships linking to the main officeDocument, thumbnails, and metadata parts. Core properties use OPC relationship prefix `http://schemas.openxmlformats.org/package/2006/relationships` with suffix `/metadata/core-properties` (usually `/docProps/core.xml`), while extended and custom properties use OfficeDocument prefix `http://schemas.openxmlformats.org/officeDocument/2006/relationships` with suffixes `/extended-properties` (`/docProps/app.xml`) and `/custom-properties` (`/docProps/custom.xml`). Always discover parts by following relationship `Type` URIs rather than guessing paths.

WordprocessingML places the main body in `/word/document.xml` (content type `application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml`), typically accompanied by `styles.xml`, `numbering.xml`, `settings.xml`, `fontTable.xml`, and `theme/theme1.xml`. Per-part relationships live at `{dir}/_rels/{filename}.rels` (inserting `_rels` before the final segment and appending `.rels`), and `Relationship/@Id` (`xsd:ID`) values must be unique within each `.rels` part.

### Part naming, non-derivability, and piece interleaving

Part URIs use ASCII case-insensitive equivalence and must:

- Start with `/` (and never end with `/` except the package root), using forward slashes only.
- Have non-empty segments containing no `.` or `..` and no trailing dot.
- Forbid whitespace, control characters, `\`, `#`, `?`, percent-encoded slash (`%2F`) or backslash (`%5C`), and percent-encoded unreserved IRI characters.
- Satisfy non-derivability: no part name may equal another part name plus `/` and additional segments under ASCII case-insensitive comparison. `/_rels/.rels` and any path whose penultimate segment is `_rels` and whose final segment ends with `.rels` are reserved strictly for Relationships parts. Distinct part names should also remain distinct and non-derivable after NFC or NFD Unicode normalization.

Physical OPC packages may interleave streams—applying to physical part streams and `/[Content_Types].xml`—by splitting a logical stream into `{logical_name}/[0].piece` through `{logical_name}/[n].last.piece` using 0-based decimal indices without leading zeros. Pieces are never addressable in abstract OPC; concatenate contiguous piece payloads `0..n` in ascending order before parsing XML or media bytes.

### Relationship target resolution

When resolving `<Relationship>`, omitted `@TargetMode` defaults to `Internal`. Resolve `Internal` `@Target` values relative to the owning source part URI (or `/` for `/_rels/.rels`, never the `_rels/` directory): a leading `/` anchors at package root, while relative targets join with the source folder and collapse `..` segments. `TargetMode="External"` references an external URI outside the ZIP archive.

## ODF

ODF packages are also ZIP archives, beginning at entry index `0` with an uncompressed `mimetype` file (`compression method = 0`, `extra_field_length = 0`, filename starting at byte offset `30`, payload starting at byte offset `38`) holding exact ASCII media-type bytes without a trailing newline (e.g., `application/vnd.oasis.opendocument.text`).

`META-INF/manifest.xml` (`<manifest:manifest>`) declares `manifest:version` and lists `<manifest:file-entry>` rows with `manifest:media-type` and package-relative `manifest:full-path` without a leading slash (using `"/"` for the package root and trailing slashes for embedded subdocuments; `mimetype` and `META-INF/manifest.xml` themselves are unlisted). Document XML splits across four root streams:

- `content.xml` (`office:document-content`) — body tree and body automatic styles.
- `styles.xml` (`office:document-styles`) — shared styles and master page styles.
- `meta.xml` (`office:document-meta`) — Dublin Core metadata and document statistics.
- `settings.xml` (`office:document-settings`) — view state and compatibility flags.

## Viewer checklist

- Reassemble `{logical_name}/[0].piece`..`[n].last.piece` streams in ascending `0..n` order before reading OPC XML or media.
- Validate part-name syntax and prefix non-derivability separately from XML parsing so malformed packages fail fast.
- Resolve the main document and `docProps` parts by relationship `Type` URI, and resolve `Internal` targets against the source part URI.
- Check normalized `Override/@PartName` entries before falling back to lowercased `Default/@Extension` mappings.
