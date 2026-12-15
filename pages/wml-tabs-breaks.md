---
id: "wml/tabs-breaks"
title: "Word tab stops, breaks, hyphens, and symbols"
format: "OOXML WordprocessingML"
elements: ["w:tabs","w:tab","w:br","w:cr","w:noBreakHyphen","w:softHyphen","w:sym"]
facts: ["wml.tabs.custom","wml.tabs.clear","wml.tabs.default","wml.tab.inline","wml.br","wml.cr","wml.inline.hyphens","wml.sym","wml.tabs.barAndDecimal","wml.ptab.positional","wml.hyphenation.controls","wml.text.whitespacePreserve","wml.tabs.hangingIndentImplicitStop","wml.tabsBreaks.viewer"]
tests: ["corpus/docx/t22-tabs-breaks-spaces.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word tab stops, breaks, hyphens, and symbols

**What a viewer does with it:** resolve custom, cleared, positional, and default tab targets; handle breaks, whitespace preservation, and hyphenation rules; and render inline special hyphens and symbols.

## Custom, positional, and default tab stops

`w:pPr/w:tabs/w:tab` sets `w:val` (`clear`, `start`, `center`, `end`, `decimal`, `bar`, `num`, `left`, `right`), signed `w:pos` in twips from the text margin, and `w:leader` (`none` default, `dot`, `hyphen`, `underscore`, `heavy`, `middleDot`):

- `w:val="clear"` cancels an inherited paragraph-style stop at that exact `w:pos` twip offset without adding a stop.
- `w:val="bar"` draws a vertical rule at `w:pos` on every line of the paragraph without consuming inline `w:r/w:tab` advances; `decimal` aligns the following segment on its radix character (or trailing edge when absent); deprecated `num` acts as a `start`/`left` stop.
- `w:r/w:tab` advances strictly past the current `x` to the smallest non-cleared, non-`bar` custom stop, or to the next positive multiple of `/word/settings.xml/w:defaultTabStop` (default `720` twips = `0.5 in`). When a paragraph defines `w:ind/@w:left` + `w:ind/@w:hanging` (e.g. `TOC1–TOC4`), an implicit left tab stop sits at `w:left` so a first `<w:tab/>` before `w:left` advances to `w:left` (the hanging slot) rather than the default tab grid, and a subsequent right-aligned leader tab at `w:pos` aligns to `w:pos` independent of the negative hanging first-line indent.
- `w:r/w:ptab` jumps directly to a `w:alignment` (`left`, `center`, `right`) relative to `w:relativeTo` (`margin` or `indent`) with `w:leader` (`none`, `dot`, `hyphen`, `underscore`, `middleDot`), ignoring `w:pPr/w:tabs`.

## Breaks, whitespace, hyphenation, and symbols

`w:r/w:br` takes `w:type` (`textWrapping` default, `page`, `column`) and `w:clear` (`none` default, `left`, `right`, `all`). `w:r/w:cr` carries no attributes and breaks lines like a non-clearing `textWrapping` `w:br` (distinguished from Shift+Enter `w:br` only under legacy `w:doNotExpandShiftReturn` justification).

On `w:t`, `w:delText`, and `w:instrText`, `xml:space="preserve"` retains leading, trailing, and repeated `U+0020` spaces verbatim; when omitted or `default`, leading/trailing whitespace may trim. Producers emit sibling `w:tab` and `w:br`/`w:cr` elements rather than raw `\t` or `\n` inside `w:t`.

`w:noBreakHyphen` renders an unbreakable `U+2011`, while `w:softHyphen` inserts a discretionary `U+00AD` break. Automatic hyphenation uses `/word/settings.xml` flags (`w:autoHyphenation`, `w:hyphenationZone` default `360` twips, `w:consecutiveHyphenLimit` where `0` is unlimited, `w:doNotHyphenateCaps`) and `w:pPr/w:suppressAutoHyphens` (which still honors explicit `w:softHyphen`). `w:sym` renders 4-hex `w:char` from `w:font` (Word `F0xx` PUA remapping for Symbol/Wingdings needs confirmation).

## Viewer checklist

- Subtract `w:val="clear"` positions from inherited stops before resolving `w:tab`, and skip `bar` stops when advancing `x`.
- Advance `w:tab` strictly forward using `720` twips as the fallback `defaultTabStop`.
- Treat omitted `w:type` on `w:br` identically to `textWrapping`.
