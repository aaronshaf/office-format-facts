---
id: "odf/revisions-comments"
title: "ODF tracked changes and annotations"
format: "OpenDocument Text"
elements: ["text:tracked-changes","text:changed-region","text:change-start","text:change-end","text:change","office:annotation","office:annotation-end"]
facts: ["odf.trackedChanges.container","odf.change.insertion","odf.change.deletion","odf.change.formatChange","odf.annotation","odf.annotation.range","odf.revisions.viewer","odf.trackedChanges.recordingFlag","odf.change.markersAndPairing","odf.annotation.metadataAndDisplay","odf.annotation.loextResolved","odf.annotation.loextReplyThread"]
tests: ["corpus/odt/t21-revisions-comments.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF tracked changes and annotations

**What a viewer does with it:** ignore out-of-line `text:tracked-changes` registries and inline `office:annotation` subtrees during plain prose extraction, while resolving `text:change-id` references, annotation ranges, and LibreOffice resolution/reply metadata when displaying markup.

## Tracked changes

`text:tracked-changes` sits inside `office:text` or header/footer scopes (`style:header`, `style:header-left`, `style:header-first`, `style:footer`, `style:footer-left`, `style:footer-first`), carrying `@text:track-changes` (boolean, default `true`). When `text:tracked-changes` is absent in a scope, ignore any orphaned `text:change*` markers there. Inside `text:tracked-changes`, each `text:changed-region` (keyed by `xml:id` and optional legacy `text:id`) holds `office:change-info` (`dc:creator`, `dc:date`, optional comment `text:p` blocks) plus an action child (`text:insertion`, `text:deletion`, or `text:format-change`).

Body markers reference `text:changed-region/@xml:id` via `text:change-id`, and markers sharing a `text:change-id` must agree on action type:

- **Insertions & format changes:** inserted runs stay inline between `text:change-start` and `text:change-end` point markers; `text:format-change` records formatting revision metadata (and may bracket reformatted runs with `text:change-start`/`end`) without moving or deleting text.
- **Deletions:** deleted paragraphs or spans move out of body flow into `text:changed-region/text:deletion`, leaving an empty `text:change` anchor point in the body.

## Inline annotations and LibreOffice extensions

`office:annotation` sits inline inside `text:p`, `draw:page`, or `table:table-cell`, holding `dc:creator`, `dc:date` (ISO dateOrDateTime), deprecated display-only `meta:date-string`, `meta:creator-initials`, comment `text:p` / `text:list` blocks, and optional `office:display` (boolean UI visibility flag). Multi-run annotations set `office:name` matched by a subsequent empty `office:annotation-end/@office:name`.

In LibreOffice's extension namespace (`urn:org:documentfoundation:names:experimental:office:xmlns:loext:1.0`), `@loext:resolved` (`true` or `false`) tracks comment resolution state and `@loext:parent-name` links reply annotations to the parent `office:annotation/@office:name`.

## Viewer checklist

- Skip `text:tracked-changes` and `office:annotation` subtrees during accepted body text extraction.
- Pair `text:change-start`/`end` and `text:change` with `text:changed-region/@xml:id` via `text:change-id` when rendering tracked markup.
- Pair `office:annotation` and `office:annotation-end` via `office:name` (and thread replies via `loext:parent-name`).
