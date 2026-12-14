---
id: "wml/paragraph-layout"
title: "Word paragraph layout (alignment, indents, spacing, breaks)"
format: "OOXML WordprocessingML"
elements: ["w:pPr","w:jc","w:ind","w:spacing","w:keepNext","w:keepLines","w:pageBreakBefore","w:br"]
facts: ["wml.pPr.jc","wml.pPr.ind","wml.pPr.spacing.beforeAfter","wml.pPr.spacing.collapse","wml.pPr.spacing.line","wml.pPr.keepNext","wml.pPr.keepLines","wml.pPr.pageBreakBefore","wml.r.br.page","wml.pPr.bidi","wml.pPr.widowControl","wml.pPr.eastAsianLineBreak"]
tests: ["corpus/docx/t15-paragraph-indents-spacing.docx","corpus/docx/t16-page-break-keep.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word paragraph layout

**What a viewer does with it:** resolve each block's alignment, indents, line height, collapsed vertical gap, keep/widow rules, and East Asian wrapping behavior before breaking lines and pages.

## Alignment, direction, and wrapping

`w:pPr/w:jc` selects block alignment (`start`, `center`, `end`, `both`, `mediumKashida`, `distribute`, `numTab`, `highKashida`, `lowKashida`, `thaiDistribute`, plus Transitional aliases `left` and `right`). `both` applies full line justification except on the last line. `w:pPr/w:bidi` sets right-to-left base paragraph direction and flips logical `start`/`end` alignment and indents.

East Asian and facing-page controls on `w:pPr` include `w:wordWrap` (default `true`, word-boundary vs character-level wrapping), `w:kinsoku` (default `true`, CJK line-start/end prohibitions), `w:overflowPunct` (allowing trailing CJK punctuation to hang past the margin), and `w:mirrorIndents` (interpreting left/right indents as inside/outside on facing pages).

## Indents and spacing

`w:pPr/w:ind` accepts twip attributes (`w:left`, `w:right`, `w:start`, `w:end`, `w:firstLine`, `w:hanging`) and hundredths-of-a-character attributes (`w:startChars`, `w:endChars`, `w:firstLineChars`, `w:hangingChars`, `w:leftChars`, `w:rightChars`). When `w:hanging` is positive, it overrides `w:firstLine` and places line 1 at `left - hanging`.

`w:pPr/w:spacing` controls vertical margins (`w:before`, `w:after` in twips; `w:beforeLines`, `w:afterLines` in hundredths of a line; `w:beforeAutospacing`, `w:afterAutospacing`) and line height (`w:line`, `w:lineRule`):

- Vertical gaps between consecutive paragraphs collapse to `max(prev.after, curr.before)`; `w:contextualSpacing` drops spacing between adjacent paragraphs sharing the same paragraph style (border interaction needs confirmation in Microsoft Word).
- With `w:lineRule="auto"` (default), `w:line` is measured in 240ths of a single line (`240 = 100%`, `360 = 150%`); `exact` and `atLeast` interpret `w:line` in twips.

## Pagination hints and explicit breaks

`w:widowControl` defaults to `true` when omitted, preventing single isolated first or last paragraph lines across a page break unless explicitly turned off. `w:keepNext` ties a paragraph to the following block on the same page, `w:keepLines` keeps paragraph lines together when the whole block fits on one page, and `w:pageBreakBefore` forces the paragraph onto a new page. Mid-paragraph `w:r/w:br` triggers `page` or `column` transitions (`textWrapping` or omitted `w:type` breaks only the line).

## Viewer checklist

- Subtract positive `w:hanging` from the base leading indent before wrapping line 1.
- Collapse adjacent `w:after` and `w:before` values with `max` unless `w:contextualSpacing` suppresses the gap.
- Treat omitted `w:widowControl`, `w:wordWrap`, and `w:kinsoku` as enabled (`true`) and honor `w:keepNext`, `w:keepLines`, and `w:pageBreakBefore`.
