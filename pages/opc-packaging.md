---
id: "opc/packaging"
title: "Package layout (OPC and ODF ZIP)"
format: "OOXML OPC + ODF package"
facts: ["opc.container","opc.part-name.rules","opc.content-types.override","opc.relationships","opc.docx.main","opc.odf.container","opc.odf.mimetype","opc.docProps.parts","opc.rels.targetResolution","opc.content-types.normalization","opc.odf.mimetypeZipRules","opc.odf.manifestEntries","opc.odf.xmlStreamsSplit"]
written_from: "facts only (no spec text in writer context)"
---

# Package layout

**What a viewer does first:** open the ZIP, read how parts are typed, follow relationships to the main document stream, then parse XML.

## OOXML (OPC)

An Office Open XML file is a ZIP. Two roots matter for every format:

1. `[Content_Types].xml` — assigns media types by extension (`Default`, extracted after the final basename dot and ASCII-lowercased) and exact path (`Override`). Normalization validates part URIs first; matching `Override/@PartName` entries win using ASCII case-insensitive comparison, and dotless basenames require an explicit `Override`. Duplicate folded `PartName` or `Extension` keys are invalid.
2. `_rels/.rels` — package relationships linking to the main document, thumbnails, and metadata parts. Core properties use OPC relationship suffix `/metadata/core-properties` (usually `/docProps/core.xml`), while extended and custom properties use OfficeDocument suffixes `/extended-properties` (`/docProps/app.xml`) and `/custom-properties` (`/docProps/custom.xml`). Always follow `Type` URIs rather than guessing paths.

WordprocessingML keeps the body in `/word/document.xml`. That part has its own `document.xml.rels` for styles, numbering, headers, images, and other linked parts. Part names are absolute paths starting with `/`, matched using ASCII case-insensitive equivalence, rejecting `.`, `..`, trailing dots in segments, backslashes, whitespace, `#`, `?`, control bytes, and `%2F`/`%5C` escapes.

When resolving a `<Relationship>`, omitted `TargetMode` defaults to `Internal`. Resolve `Internal` `@Target` relative to the owning source part URI (or `/` for `/_rels/.rels`, never the `_rels/` directory): a leading `/` anchors at package root, while relative targets resolve against the source directory and collapse `..` segments. `TargetMode="External"` points outside the package and never maps to a ZIP stream.

A viewer should reject or skip malformed part names early rather than mis-resolving targets.

## ODF

ODF is also ZIP-based, starting with an uncompressed `mimetype` entry at index 0 (`method = 0`, zero extra-field bytes) so the ASCII media-type string begins directly at offset 38 with no trailing newline.

`META-INF/manifest.xml` declares `manifest:version` and lists `<manifest:file-entry>` rows with `manifest:media-type` and package-relative `manifest:full-path` (using `"/"` for the package root and trailing slashes for embedded subdocuments; `mimetype` and the manifest itself are omitted). Document XML splits cleanly across four root streams: `content.xml` (body tree and body auto styles), `styles.xml` (shared styles and master headers/footers), `meta.xml` (Dublin Core metadata and statistics), and `settings.xml` (view state and compatibility flags).

## Viewer checklist

- Resolve the main document part and `docProps` parts by relationship `Type` URI before loading auxiliary streams.
- Resolve `Internal` `.rels` targets against the source part URI and treat `TargetMode="External"` as non-package references.
- Lowercase extensions after the final dot for `[Content_Types].xml` `Default` fallback only after checking normalized `Override` paths.
- Keep part-name validation separate from XML parsing so bad packages fail fast.