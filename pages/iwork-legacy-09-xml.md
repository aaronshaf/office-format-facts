---
id: "iwork/legacy-09-xml"
title: "Legacy iWork '05–'09 XML & APXL Formats"
format: "iwork"
facts: ["iwork.legacy09.packageContainerVariants","iwork.legacy09.rootEntryByApp","iwork.legacy09.gzipPayloadDetection","iwork.legacy09.xmlNamespacePrefixes","iwork.legacy09.idAndIdrefGraph","iwork.legacy09.pagesTextStorageMarkup","iwork.legacy09.pagesSectionAndPageLayout","iwork.legacy09.numbersWorkspaceAndTable","iwork.legacy09.keynoteSlideListAndMasters","iwork.legacy09.stylesheetCascade","iwork.legacy09.mediaAndDataReferences","iwork.legacy09.quicklookPreviews","iwork.legacy09.legacyEncryptionFormat","iwork.legacy09.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Legacy iWork '05–'09 XML & APXL Formats

**What a viewer does with it:** open a `.pages`, `.numbers`, or `.key` package from the 2005–2009 generation, locate `index.xml` or `index.apxl`, sniff whether the root payload is plain XML or gzip-wrapped, parse namespace-heavy XML with a two-pass `sfa:ID` / `sfa:IDREF` graph, and render text, spreadsheets, or slides while resolving media from package-relative paths—or fall back to QuickLook assets when encryption blocks decode.

## Package shape versus modern IWA

Legacy containers differ structurally from post-2013 IWA archives. Instead of `Index/*.iwa` Snappy protobuf members, the legacy family centers on one root XML index plus sibling binary assets inside either a macOS directory bundle or a flat ZIP whose member names mirror that bundle.

| Aspect | Legacy '05–'09 | Modern IWA era |
| --- | --- | --- |
| Primary index | `index.xml` (Pages/Numbers) or `index.apxl` (Keynote) | `Index/Document.iwa` and companions |
| Payload encoding | UTF-8 XML or gzip-compressed XML at root | Snappy-framed protobuf per `.iwa` |
| Media layout | Root-level files and `Data/` siblings | `Data/` hashed blobs via metadata index |

## Root entry selection and gzip sniffing

Pages and Numbers identify their root catalog as `index.xml`. Keynote uses `index.apxl` with the Keynote-specific `key:` vocabulary. After the outer wrapper opens, choose the reader based on which root filename is present.

The root bytes are not always literal XML. Valid packages may start with the UTF-8 prolog (`<?xml`) or with gzip magic (`1f 8b`). Viewers must sniff magic bytes before invoking an XML parser and inflate gzip payloads when needed.

## Namespaces, versions, and the ID graph

Legacy XML relies on predictable prefix families: `sf:` shared framework (text, geometry, tables), `sl:` Pages layout, `ls:` Numbers workspaces, `key:` presentations, and `sfa:` serialization identity. Large integer `version` attributes on roots and stylesheets signal producer generations; treat them as compatibility hints rather than hard rejects unless parsing fails.

Shared objects use `sfa:ID` on defining nodes and `sfa:IDREF` on `-ref` companions. Styles, geometries, tabular models, and media descriptors are emitted once and referenced many times. Build an ID map in a first pass, then resolve references while constructing the live document—reference order is not guaranteed to follow document order.

## Pages: text, sections, and drawables

Body copy lives under `sf:text-storage` → `sf:text-body`, with `sf:p` paragraphs and `sf:span` runs. Breaks and tabs appear as explicit elements (`sf:br`, `sf:crbr`, `sf:pgbr`, `sf:tab`); attachments use `sf:attachment` tied into the drawable graph. Character and paragraph properties resolve through `sf:style` indirection into `sf:stylesheet`.

Sections connect via `sf:section`, `sf:layoutstyle`, and `sl:section-prototypes`. Headers and footers sit in `sf:headers` / `sf:footers`. Page visuals stack through `sf:drawables` and `sf:page-group` layers sharing one coordinate space per printed page.

## Numbers: workspaces and grids

`ls:document` hosts `ls:workspace-array` → `ls:workspace` sheet canvases. Each table pairs `sf:tabular-info` with `sf:tabular-model` linked by shared IDs. Cell storage uses `sf:grid` with typed cells (`sf:n`, `sf:t`, `sf:b`, `sf:d`) and optional `sf:formula` expression children. Materialize the grid to row/column addresses before evaluating formulas.

## Keynote: masters, slides, notes

`key:presentation` aggregates `key:theme-list` master definitions and `key:slide-list` slide instances. Slides expose `key:page` drawables plus `key:title-placeholder` and `key:body-placeholder` slots inherited from masters. Presenter content often appears in per-slide `key:notes` subtrees.

## Stylesheets and media

`sf:stylesheet` collects `sf:styles` and `sf:anon-styles`. Effective formatting requires walking `sf:parent-ref` chains and merging sparse `sf:property-map` overrides child-over-parent.

Binary media typically resides at the package root or under `Data/`. Drawables reference files through `sf:path` relatives or `sf:unfiltered-ref` into ID-tagged descriptors; small inline previews may use `sf:image-binary` with `sf:size` dimensions.

## QuickLook, encryption, and checklist

Apple-era saves often embed `QuickLook/Thumbnail.jpg` and sometimes `QuickLook/Preview.pdf` for Finder previews. These are valuable zero-parser fallbacks but are not guaranteed in re-packed or stripped files.

Password-protected legacy packages replace readable XML with encrypted containers or utility staging entries (including patterns such as encrypted index gzip names and SFUtility-related members). Without a password, ciphertext must not be fed to XML or gzip-XML pipelines—surface encryption explicitly.

### Viewer checklist

- Classify ZIP versus bundle, then `index.xml` / `index.apxl` versus modern `Index/*.iwa`.
- Sniff root bytes for XML prolog versus gzip; inflate before parse when needed.
- Two-pass `sfa:ID` registration and `sfa:IDREF` resolution for styles, tables, and drawables.
- Bind `sf:`, `sl:`, `ls:`, and `key:` prefixes; gate on version attributes when parse errors cluster.
- Pages: expand text-storage hierarchy and explicit break/attachment elements.
- Numbers: map workspaces to sheets and grids before formulas.
- Keynote: resolve theme masters, then slide placeholders and notes.
- Load `sf:path` / `Data/` media; fall back to QuickLook PDF or JPEG when XML is blocked.