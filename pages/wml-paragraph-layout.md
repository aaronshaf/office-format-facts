---
id: "wml/paragraph-layout"
title: "Word paragraph layout (alignment, indents, spacing, breaks)"
format: "OOXML WordprocessingML"
elements: ["w:pPr","w:jc","w:ind","w:spacing","w:keepNext","w:keepLines","w:pageBreakBefore","w:br"]
facts: ["wml.pPr.jc","wml.pPr.ind","wml.pPr.spacing.beforeAfter","wml.pPr.spacing.collapse","wml.pPr.spacing.line","wml.pPr.keepNext","wml.pPr.keepLines","wml.pPr.pageBreakBefore","wml.r.br.page","wml.pPr.bidi"]
tests: ["corpus/docx/t15-paragraph-indents-spacing.docx","corpus/docx/t16-page-break-keep.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word paragraph layout

**What a viewer does with it:** compute each block's horizontal line bounds, line height, collapsed vertical gap, and keep/break constraints before laying out lines.

## Alignment and direction

`w:jc` selects block alignment (`start`, `center`, `end`, `both`, `distribute`, `left`, `right`). `both` justifies full lines; `w:bidi` switches paragraph base direction to right-to-left and flips logical `start`/`end` alignment and indents.

## Indents and spacing

`w:ind` stores twips for `w:left`/`w:right` (or logical `w:start`/`w:end`), `w:firstLine`, and `w:hanging`. When `w:hanging` is positive it overrides `w:firstLine`, placing line 1 at `left - hanging`.

`w:spacing` controls vertical margins (`w:before`, `w:after` in twips) and line height (`w:line`, `w:lineRule`):

- Vertical gaps between consecutive paragraphs collapse to `max(prev.after, curr.before)` unless `w:contextualSpacing` suppresses space between matching adjacent styles.
- With `w:lineRule="auto"` (default), `w:line` is measured in 240ths of a single line (`240` = 100%, `360` = 150%); `exact` and `atLeast` interpret `w:line` in twips.

## Pagination hints and explicit breaks

`w:keepNext` ties a paragraph to the following block on the same page, `w:keepLines` avoids mid-paragraph page breaks when the block fits on one page, and `w:pageBreakBefore` starts a fresh page before the paragraph. Inline `w:br` elements inside runs handle explicit `page`, `column`, or `textWrapping` breaks.

## Viewer checklist

- Subtract `w:hanging` from the base leading indent before wrapping line 1.
- Collapse adjacent `w:after` and `w:before` values with `max`, rather than summing them.
- Honor `w:keepNext`, `w:keepLines`, and `w:pageBreakBefore` during page breaking.
