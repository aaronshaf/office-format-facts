---
id: "odf/text-page-sequence-ruby"
title: "ODF text page sequences and ruby (ODF 1.4 Part 3 §5.2, §6.4)"
format: "ODF 1.4 Schema"
elements: ["text:page-sequence","text:page","text:ruby","text:ruby-base","text:ruby-text"]
facts: ["odf.textPageSequenceRuby.pageSequenceRole","odf.textPageSequenceRuby.pageSequenceElement","odf.textPageSequenceRuby.pageElement","odf.textPageSequenceRuby.masterPageNameAttribute","odf.textPageSequenceRuby.rubyPurposeAndLayout","odf.textPageSequenceRuby.rubyElement","odf.textPageSequenceRuby.rubyBaseElement","odf.textPageSequenceRuby.rubyTextElement","odf.textPageSequenceRuby.rubyInParagraphAlgorithms","odf.textPageSequenceRuby.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF text page sequences and ruby

**What a viewer does with it:** resolve master page names from empty `text:page` markers inside `text:page-sequence`, render `text:ruby-base` as ordinary inline text, and position `text:ruby-text` from ruby styles without counting annotation text toward plain paragraph extraction.

## Page sequences (§5.2)

`text:page-sequence` lives under `office:text`, carries no attributes, and contains only `text:page` children. A sequence must include at least one page child.

Each `text:page` is an empty element with a single `text:master-page-name` attribute (a `styleNameRef`). When a sequence lists multiple pages, the first page's master name becomes the document default master style.

## Ruby (§6.4)

Ruby annotates a base string with supplementary text above or below, commonly for pronunciation. The wrapper `text:ruby` accepts `text:style-name`, which references a ruby style for layout.

| Part | Element | Attributes | Content |
|------|---------|------------|---------|
| Wrapper | `text:ruby` | `text:style-name` | `text:ruby-base`, `text:ruby-text` |
| Base | `text:ruby-base` | none | full inline paragraph content |
| Annotation | `text:ruby-text` | `text:style-name` | plain character data only |

Inline parents for `text:ruby` match other text spans: `text:a`, `text:h`, `text:meta`, `text:meta-field`, `text:p`, `text:ruby-base`, and `text:span`. Nested ruby inside a base is allowed.

`text:ruby-text` is excluded from a paragraph's character content. White-space collapsing replaces each `text:ruby` with its `text:ruby-base` subtree before later collapse steps.

## Viewer checklist

- Resolve `text:master-page-name` on each `text:page` against master page styles; use the first page in a multi-page sequence as the default master.
- Render `text:ruby-base` inline normally; place `text:ruby-text` using the ruby style from `text:ruby` and any text style on the annotation.
- Omit `text:ruby-text` from plain-text extraction and white-space collapse totals.
- Treat page sequence elements as structural unless the viewer models explicit master-page switching.