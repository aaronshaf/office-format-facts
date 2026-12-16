---
id: "odf/master-docs-linked-sections"
title: "ODF Master Documents, Linked Sections, External Sheet Sources, and DDE Links"
format: "odf"
elements: ["text:section","text:section-source","office:dde-source","table:dde-link","table:table-source","text:table-of-content","text:alphabetical-index"]
facts: ["odf.master.packageMimeTypes","odf.master.sectionSourceLink","odf.master.cachedSectionBody","odf.master.sectionProtection","odf.master.conditionalDisplay","odf.master.stylePrecedence","odf.master.sectionDdeSource","odf.master.spreadsheetDdeLinks","odf.master.externalTableSource","odf.master.crossSubdocumentIndexes","odf.master.externalLinkAndDdeSecurity","odf.master.viewerChecklist"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Master Documents, Linked Sections, and External Sources

**What a viewer does with it:** handle `.odm` and `.otm` master files through the regular `office:text` renderer, display cached inline content inside `text:section` and `table:table` elements without resolving external files, respect `@text:display="none"`, render `@text:protected="true"` sections as normal text, and never execute DDE links or auto-fetch external `@xlink:href` paths.

## Master document packages and linked sections

Master documents (`.odm`, MIME `application/vnd.oasis.opendocument.text-master`) and master templates (`.otm`, MIME `application/vnd.oasis.opendocument.text-master-template`) store a normal `office:body/office:text` root stream that stitches together external chapters via `<text:section>` containers.

Each linked `<text:section>` places a `<text:section-source>` child ahead of its block content, carrying `@xlink:href` (target path or IRI), optional `@text:section-name` (selecting one named sub-section rather than the whole target file), optional `@text:filter-name`, and `@xlink:type="simple"` / `@xlink:show="embed"`.

Because ODF writes the last-fetched blocks (`text:p`, `text:h`, `table:table`, or nested `text:section`) inside `<text:section>` right after `<text:section-source>` or `<office:dde-source>`, a static reader renders the cached body in place without resolving external files.

## Protection, conditional display, and style precedence

- **Read-only flags:** `@text:protected`, `@text:protection-key`, and `@text:protection-key-digest-algorithm` (defaulting to SHA-1) prevent casual edits in authoring tools while leaving the section XML unencrypted, so readers draw protected master sections directly.
- **Conditional visibility:** `@text:display` supports `true` (default), `none` (always hidden), and `condition` evaluated with `@text:condition` (which hides the block when true). Static viewers drop `none` sections and display `true` plus cached fallback blocks for unevaluated `condition` expressions.
- **Style overrides:** Named styles in the master package's `styles.xml` (`office:styles`) win over same-named subdocument styles so headings and body fonts stay consistent across chapters; non-colliding subdocument styles are preserved, and subdocument `office:automatic-styles` remain local to the cached section content.

## DDE sources and external spreadsheet links

`<office:dde-source>` can appear either as a leading child of `<text:section>` (never alongside `<text:section-source>`) or inside `<text:dde-connection-decls>`, declaring `@office:dde-application`, `@office:dde-topic`, `@office:dde-item`, optional `@office:name`, and `@office:automatic-update`. Trailing blocks inside `<text:section>` store the cached text snapshot.

In spreadsheets (`office:spreadsheet`), `<table:dde-links>` contains `<table:dde-link>` wrappers pairing an `<office:dde-source>` descriptor with a cached `<table:table>` sheet grid. Externally linked sheets instead place `<table:table-source>` inside `<table:table>` with `@xlink:href`, `@table:table-name`, `@table:mode` (`copy-all` default vs `copy-results-only`), optional `@table:filter-name`/`@table:filter-options`, and `@table:refresh-delay`, while sibling `<table:table-row>` nodes keep the cached cell snapshot.

## Cross-subdocument indexes and security rules

Document-scoped `<text:table-of-content>` and `<text:alphabetical-index>` containers (`@text:index-scope="document"`) span both native master paragraphs and linked subdocuments, caching merged entries and page numbers inside `<text:index-body>` for direct static display.

For security, viewers must reject automatic resolution of remote HTTP/SMB/UNC `@xlink:href` URLs or `..` path-traversal segments on `<text:section-source>` and `<table:table-source>`, and must never launch DDE servers or honor `@office:automatic-update` or `@table:refresh-delay` upon opening a file.

## Viewer checklist

- Accept `.odm` and `.otm` MIME types through the `office:text` layout pipeline.
- Render cached inline content inside `<text:section>` and cached `<table:table>` grids directly without external I/O.
- Hide `@text:display="none"` sections and render `@text:protected="true"` plaintext content without prompting.
- Apply master `styles.xml` precedence over subdocument named styles and render materialized `<text:index-body>` entries verbatim.
- Block automatic network, UNC/SMB, or `..` traversal `@xlink:href` fetches and suppress all DDE server launches and refresh timers.
