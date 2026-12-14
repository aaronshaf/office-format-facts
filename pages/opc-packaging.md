---
id: "opc/packaging"
title: "Package layout (OPC and ODF ZIP)"
format: "OOXML OPC + ODF package"
facts: ["opc.container","opc.part-name.rules","opc.content-types.override","opc.relationships","opc.docx.main","opc.odf.container","opc.odf.mimetype"]
written_from: "facts only (no spec text in writer context)"
---

# Package layout

**What a viewer does first:** open the ZIP, read how parts are typed, follow relationships to the main document stream, then parse XML.

## OOXML (OPC)

An Office Open XML file is a ZIP. Two roots matter for every format:

1. `[Content_Types].xml` — assigns media types by extension (`Default`) and exact path (`Override`); matching `Override` entries take case-insensitive priority over extension lookup, including dot-prefixed names such as `.rels`.
2. `_rels/.rels` — package relationships, usually pointing at the main document part and core properties.

WordprocessingML keeps the body in `/word/document.xml`. That part has its own `document.xml.rels` for styles, numbering, headers, images, and other linked parts. Part names are absolute paths starting with `/`, matched using ASCII case-insensitive equivalence, rejecting `.`, `..`, trailing dots in segments, backslashes, whitespace, `#`, `?`, control bytes, and `%2F`/`%5C` escapes.

A viewer should reject or skip malformed part names early rather than mis-resolving targets.

## ODF

ODF is also ZIP-based but uses a different convention: an uncompressed `mimetype` file at the package root states the document kind, and `META-INF/manifest.xml` lists member streams. Content usually lives in `content.xml` with styles in `styles.xml`.

## Viewer checklist

- Resolve the main document part before loading auxiliary parts.
- When following relationships, resolve Internal targets relative to the source part directory.
- Keep part-name validation separate from XML parsing so bad packages fail fast.