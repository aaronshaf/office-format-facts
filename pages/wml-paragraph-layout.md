---
id: "wml/paragraph-layout"
title: "Word paragraph layout (alignment, indents, spacing, breaks)"
format: "OOXML WordprocessingML"
elements: ["w:pPr","w:jc","w:ind","w:spacing","w:snapToGrid","w:textAlignment","w:framePr","w:keepNext","w:keepLines","w:pageBreakBefore","w:br"]
facts: ["wml.pPr.jc","wml.pPr.ind","wml.pPr.spacing.beforeAfter","wml.pPr.spacing.autospacing","wml.pPr.spacing.collapse","wml.pPr.spacing.line","wml.pPr.keepNext","wml.pPr.keepLines","wml.pPr.pageBreakBefore","wml.r.br.page","wml.pPr.bidi","wml.pPr.widowControl","wml.pPr.eastAsianLineBreak","wml.pPr.lineHeight.fontMetrics","wml.pPr.lineHeight.exactClipping","wml.pPr.lineHeight.snapToGrid","wml.pPr.lineHeight.textAlignment","wml.pPr.lineHeight.compatFlags","wml.pPr.lineHeight.emptyParagraphMark","wml.pPr.lineHeight.leadingDistribution","wml.pPr.lineHeight.inlineAndVertAlign","wml.pPr.lineHeight.printerAndRounding","wml.pPr.framePrDropCap","wml.pPr.spacingBeforeTopOfPage","wml.pPr.softOverflowEmptyAbsorption","wml.p.spacingBeforeSectionStartVsSoftWrap"]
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

`w:pPr/w:spacing` controls vertical margins (`w:before`, `w:after` in twips; `w:beforeLines`, `w:afterLines` in hundredths of a line; `w:beforeAutospacing`, `w:afterAutospacing`) and line height (`w:line`, `w:lineRule`). When `w:beforeAutospacing` is true, explicit `w:before`/`w:beforeLines` are ignored in favour of the consumer's automatic space-before; `w:afterAutospacing` likewise overrides `w:after`/`w:afterLines` (ECMA-376 §17.3.1.33; LibreOffice Writer 24.2):

- Vertical gaps between consecutive paragraphs collapse to `max(prev.after, curr.before)`; `w:contextualSpacing` drops spacing between adjacent paragraphs sharing the same paragraph style (border interaction needs confirmation in Microsoft Word). At the top of document Page 1 and after automatic (soft) page breaks, `w:spacing/@w:before` is suppressed to `0`, whereas on the first content page of a new `w:sectPr` section (without confusing a restarted `w:pgNumType/@w:start="1"` section with document Page 1) `w:before` is preserved; after in-section `w:pageBreakBefore` it is preserved in Word unless `w:compat/w:suppressSpBfAfterPgBrk` is enabled (and suppressed in LibreOffice Writer).
- With `w:lineRule="auto"` (default), `w:line` is measured in 240ths of a single line (`240 = 100%`, `360 = 150%`); `exact` and `atLeast` interpret `w:line` in twips.
- Under `auto`, single-line height derives from the tallest run's OpenType `OS/2` metrics (`usWinAscent + usWinDescent` or `sTypoAscender - sTypoDescender + sTypoLineGap` when `USE_TYPO_METRICS` is set) scaled by `w:sz`, plus inline objects. Under `exact`, the line box locks strictly to `w:line` twips and clips taller glyphs or inline drawings vertically; `atLeast` enforces `max(w:line, naturalLineHeight)`.
- `w:pPr/w:snapToGrid` (default `true`) rounds each line box upward to `ceil(lineHeight / linePitch) * linePitch` when `w:sectPr/w:docGrid` sets `@w:type="lines" | "linesAndChars" | "snapToChars"` with positive `@w:linePitch`.
- `w:pPr/w:textAlignment` (`top`, `center`, `baseline`, `bottom`, `auto` default) positions mixed-size runs and inline frames vertically within the line box.
- Compatibility flags in `w:compat` (`w:noLeading`, `w:suppressTopSpacing`, `w:suppressTopSpacingWP`, `w:usePrinterMetrics`, `w:spacingInWholePoints`, `w:suppressBottomSpacing`) omit external font leading, switch to printer metrics, round paragraph spacing to whole points, or suppress extra line-spacing at page top/bottom.
- An empty `<w:p/>` reserves one full line box sized from `w:pPr/w:rPr/w:sz` (cascading through style and `docDefaults`), and non-empty paragraphs include `w:pPr/w:rPr` in the last line's max metrics unless hidden via `w:vanish`. However, trailing empty paragraphs (no visible runs/drawings, zero `w:before`/`w:after`, no `w:pageBreakBefore`) that overflow onto the top of the next page after a soft page break are absorbed at the break rather than inserting blank top space.
- Unlike CSS half-leading, Word places extra `auto`-multiplier spacing (`w:line > 240`) below the line's descent; under `exact`/`atLeast`, extra height above descent shifts the baseline to `lineBoxHeight - descent`. Under `auto`/`atLeast`, inline `wp:inline` drawings expand ascent above the baseline without multiplying the image height by the `auto` factor, whereas `exact` clips inline drawings and raised `w:position` runs vertically.
- Drop caps are encoded as a separate preceding `w:p` with `w:framePr` (`w:dropCap="drop"|"margin"`, `w:lines="N"`, `w:wrap="around"`) whose own `w:rPr/w:sz` already carries the enlarged font size; HTML viewers must honor `w:sz` and `w:lines` directly rather than applying CSS `::first-letter` scaling, and keep the drop-cap frame coupled with its immediately following host paragraph as a single non-breaking visual unit across column and page boundaries.

## Pagination hints and explicit breaks

`w:widowControl` defaults to `true` when omitted, preventing single isolated first or last paragraph lines across a page break unless explicitly turned off. `w:keepNext` ties a paragraph to the following block on the same page, `w:keepLines` keeps paragraph lines together when the whole block fits on one page, and `w:pageBreakBefore` forces the paragraph onto a new page. Mid-paragraph `w:r/w:br` triggers `page` or `column` transitions (`textWrapping` or omitted `w:type` breaks only the line).

## Viewer checklist

- Subtract positive `w:hanging` from the base leading indent before wrapping line 1.
- Collapse adjacent `w:after` and `w:before` values with `max` unless `w:contextualSpacing` suppresses the gap.
- Treat omitted `w:widowControl`, `w:wordWrap`, and `w:kinsoku` as enabled (`true`) and honor `w:keepNext`, `w:keepLines`, and `w:pageBreakBefore`.
