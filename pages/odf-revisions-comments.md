---
id: "odf/revisions-comments"
title: "ODF tracked changes and annotations"
format: "OpenDocument Text"
elements: ["text:tracked-changes","text:changed-region","text:change-start","text:change-end","text:change","office:annotation","office:annotation-end"]
facts: ["odf.trackedChanges.container","odf.change.insertion","odf.change.deletion","odf.change.formatChange","odf.annotation","odf.annotation.range","odf.revisions.viewer"]
tests: ["corpus/odt/t21-revisions-comments.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF tracked changes and annotations

**What a viewer does with it:** ignore out-of-line deleted content inside `text:tracked-changes` and inline `office:annotation` popups during body text extraction, while joining `text:change-id` and `office:name` references when showing markup.

## Tracked changes

`office:text` stores a single `text:tracked-changes` registry listing `text:changed-region` elements keyed by `xml:id`/`text:id`, each carrying `office:change-info` (`dc:creator`, `dc:date`) and an action element (`text:insertion`, `text:deletion`, or `text:format-change`).

Inline insertions stay in body paragraphs wrapped between `text:change-start` and `text:change-end` markers referencing `text:change-id`. Deletions are removed from body flow and moved into `text:changed-region/text:deletion`, leaving only an empty `text:change` point marker at the deletion site. `text:format-change` leaves body text intact.

## Inline annotations

`office:annotation` sits inline inside `text:p` holding `dc:creator`, `dc:date`, and comment `text:p` children. Annotations spanning multiple runs specify `office:name` matched by a subsequent `office:annotation-end` marker. Body extractors must skip `office:annotation` subtrees so comment sentences do not merge into document text.

## Viewer checklist

- Skip `text:tracked-changes` and `office:annotation` when extracting accepted body text.
- Resolve `text:change-start`/`end` and `text:change` against `text:changed-region` ids to display markup.
- Pair `office:annotation` and `office:annotation-end` via matching `office:name` attributes.
