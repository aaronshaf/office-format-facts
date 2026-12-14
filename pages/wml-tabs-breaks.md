---
id: "wml/tabs-breaks"
title: "Word tab stops, breaks, hyphens, and symbols"
format: "OOXML WordprocessingML"
elements: ["w:tabs","w:tab","w:br","w:cr","w:noBreakHyphen","w:softHyphen","w:sym"]
facts: ["wml.tabs.custom","wml.tabs.clear","wml.tabs.default","wml.tab.inline","wml.br","wml.cr","wml.inline.hyphens","wml.sym","wml.tabsBreaks.viewer"]
tests: ["corpus/docx/t22-tabs-breaks-spaces.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word tab stops, breaks, and inline marks

**What a viewer does with it:** filter cleared tab stops out of inherited stop lists, advance inline `w:tab` cursors to the next stop or default 720-twip interval, handle explicit line/page breaks, and render special hyphen/symbol elements.

## Custom and default tab stops

Paragraph properties declare custom stops inside `w:tabs/w:tab` (`w:val`, `w:pos` in twips, optional `w:leader`). A stop with `w:val="clear"` suppresses an inherited style tab stop at that exact twip offset. When no custom stop sits strictly past the current horizontal cursor position, `w:tab` jumps to the next multiple of `w:defaultTabStop` from `/word/settings.xml` (defaulting to 720 twips = 0.5 in).

## Inline breaks, hyphens, and symbols

`w:br` breaks a line (`textWrapping`, default when omitted), column (`column`), or page (`page`), with optional `w:clear` float clearing (`none|left|right|all`). `w:cr` behaves like a default line break. `w:noBreakHyphen` keeps U+2011 unbreakable, `w:softHyphen` exposes a discretionary hyphenation break, and `w:sym` renders code point `w:char` from `w:font` (PUA remapping confirmation queued for Microsoft Word).

## Viewer checklist

- Subtract `w:val="clear"` positions from style-inherited tab stops before resolving tab jumps.
- Advance `w:tab` strictly forward even when sitting directly on a tab boundary.
- Treat omitted `w:type` on `w:br` identically to `textWrapping`.
