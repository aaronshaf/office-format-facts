---
id: "odf/text-bookmarks-changemarks"
title: "ODF bookmarks, reference marks, change-info metadata, and change marks (ODF 1.4 Part 3 §5.5.7–§5.5.8, §6.1.2, §6.2.1–§6.2.2)"
format: "ODF 1.4 Schema"
elements: ["text:bookmark","text:bookmark-start","text:bookmark-end","text:reference-mark","text:reference-mark-start","text:reference-mark-end","office:change-info","text:change-start","text:change-end","text:change"]
facts: ["odf.textMarks.bookmarkGeneralAndOverlap","odf.textMarks.bookmarkElementsAndRdfaRange","odf.textMarks.referenceMarkGeneralAndOverlap","odf.textMarks.referenceMarkElementsSchema","odf.textMarks.changeInfoElement","odf.textMarks.changeStartAndEndElements","odf.textMarks.changePointElementAndDeletionReconstruction","odf.textMarks.changeMarkParentContexts","odf.textMarks.marksInWhitespaceCollapse","odf.textMarks.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF bookmarks, reference marks, change-info metadata, and change marks

**What a viewer does with it:** match overlapping bookmark and reference-mark ranges via `text:name` maps, confine RDFa parsing to `text:bookmark-start`, isolate `office:change-info` revision comments from body text, handle change marks across all 22 inline and block parents (with §5.5.5 deletion splicing), and strip mark elements before folding adjacent spaces.

## Bookmarks and reference marks (§6.2.1–§6.2.2)

Both bookmarks and reference marks provide a single point marker and a start/end range pair. Every mark uses a document-unique string `text:name` shared across matching start and end tags, and ranges may overlap instead of nesting strictly. All six elements are empty and permitted only inside the seven inline parents: `text:a`, `text:h`, `text:meta`, `text:meta-field`, `text:p`, `text:ruby-base`, and `text:span`.

| Element | Shape | Attributes | Notes |
|---------|-------|------------|-------|
| `text:bookmark` | point | `text:name`, `xml:id` | Zero-width anchor |
| `text:bookmark-start` | range start | `text:name`, `xml:id`, `xhtml:about`, `xhtml:content`, `xhtml:datatype`, `xhtml:property` | Without `xhtml:content`, RDFa literal object is the text up to the paired `text:bookmark-end` |
| `text:bookmark-end` | range end | `text:name` | Lacks `xml:id` and RDFa attributes |
| `text:reference-mark` | point | `text:name` | No `xml:id` or RDFa attributes |
| `text:reference-mark-start` | range start | `text:name` | No `xml:id` or RDFa attributes |
| `text:reference-mark-end` | range end | `text:name` | No `xml:id` or RDFa attributes |

## Change-info metadata and change marks (§5.5.7–§5.5.8)

`office:change-info` carries no attributes and holds `dc:creator`, `dc:date`, and optional `text:p` revision comments. It appears inside both word-processing changes (`text:insertion`, `text:deletion`, `text:format-change`) and spreadsheet changes (`table:insertion`, `table:deletion`, `table:movement`, `table:cell-content-change`). Present these fields only in revision UI, never in body or cell prose.

The three empty change marks all take `text:change-id` (an `IDREF` resolving to `xml:id`, or legacy `text:id` when `xml:id` is absent, on a `text:changed-region` in the active tracked-changes scope):

- **`text:change-start` and `text:change-end`:** bracket body content affected by an insertion or formatting revision while leaving enclosed runs in flow.
- **`text:change`:** marks a zero-length deletion site whose removed content resides in `text:changed-region/text:deletion`. Skip it in final views; when reconstructing pre-deletion content inside `text:p` or `text:h`, strip opening tags through the first matching `<text:p>`/`<text:h>` and closing tags back to the last `</text:p>`/`</text:h>` (rewriting the host closing tag if the stripped end tag switched between paragraph and heading). Outside paragraphs and headings, splice the deletion payload directly.

All three change marks share 22 allowed parents: the 7 inline parents listed above plus 15 block or container parents (`draw:text-box`, `office:text`, `style:footer`, `style:footer-first`, `style:footer-left`, `style:header`, `style:header-first`, `style:header-left`, `table:covered-table-cell`, `table:table-cell`, `text:deletion`, `text:index-body`, `text:index-title`, `text:note-body`, and `text:section`). List elements (`text:list`, `text:list-item`, `text:list-header`) are not direct parents.

## Mark elements during white-space collapsing (§6.1.2)

Bookmarks, reference marks, and change marks forbid `text:s`, `text:tab`, and `text:line-break` children, so the base collapsing algorithm removes them. Under the ODF 1.2 interoperability variant, mark elements (including index marks) are removed in step 2a rather than replaced with zero-count `<text:s text:c="0"/>` barriers in step 2b. Consequently, spaces flanking a mark tag still merge into a single `U+0020` space.

## Viewer checklist

- Track open bookmark and reference-mark ranges in `text:name`-keyed maps rather than stacks so overlapping ranges resolve properly.
- Parse RDFa attributes only on `text:bookmark-start`, falling back to the enclosed range text when `xhtml:content` is absent.
- Keep `office:change-info` children out of body and cell text extraction for both text and spreadsheet changes.
- Handle change marks across all 22 inline and block parents, resolving `text:change-id` within the active scope and applying §5.5.5 tag trimming when showing inline deletions.
- Strip bookmark, reference-mark, and change-mark tags before collapsing neighboring spaces in paragraphs.
