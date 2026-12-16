---
id: "wml/east-asian-ruby"
title: "East Asian typography, ruby, and document grid"
format: "docx"
elements: ["w:ruby","w:rubyPr","w:rubyAlign","w:eastAsianLayout","w:kinsoku","w:overflowPunct","w:docGrid","w:textDirection","w:em","w:fitText"]
facts: ["wml.cjk.rubyStructure","wml.cjk.rubyAlign","wml.cjk.rubyFontMetrics","wml.cjk.eastAsianLayout","wml.cjk.kinsoku","wml.cjk.overflowAndTopLinePunct","wml.cjk.autoSpaceDEandDN","wml.cjk.wordWrap","wml.cjk.textDirection","wml.cjk.docGrid","wml.cjk.emphasisMarks","wml.cjk.fitText","wml.cjk.combineAndVerticalFlow","wml.cjk.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# East Asian typography and ruby

**What a viewer does with it:** apply CJK line-breaking rules, ruby annotations, combined/vertical runs, section grids, and fit-to-width runs before finalizing line boxes.

## Ruby (`w:ruby`)

A `w:ruby` block contains `w:rubyBase` (primary text), `w:rt` (phonetic guide), and `w:rubyPr` (layout). `w:rubyPr/w:rubyAlign` accepts `center`, `distributeLetter`, `distributeSpace`, `left`, `right`, and `rightVertical` for vertical flow.

Font metrics on `w:rubyPr` use half-point units: `w:hps` sizes the guide, `w:hpsRaise` offsets it vertically, optional `w:hpsBaseText` overrides base size, and `w:lid` supplies a BCP-47 language tag.

## East Asian paragraph and run properties

- **`w:eastAsianLayout`:** `@w:id` pairs combined runs; `@w:combine` enables two-lines-in-one; `@w:combineBrackets` selects `none`, `round`, `square`, `angle`, or `curly`; `@w:vert` renders horizontal Latin inside vertical columns (tatenakayoko); `@w:vertCompress` tightens combined text vertically.
- **`w:kinsoku`:** defaults **true**—line-start/end prohibitions for punctuation and small kana.
- **`w:overflowPunct`:** trailing CJK punctuation may hang past the margin; **`w:topLinePunct`** compresses opening punctuation at line starts.
- **`w:autoSpaceDE` / `w:autoSpaceDN`:** default **true**—quarter-em space between ideographs and Latin letters or digits.
- **`w:wordWrap`:** default **true**; `false` allows mid-word Latin breaks in CJK paragraphs.
- **`w:em`:** emphasis marks `dot`, `comma`, `circle`, `underDot`.
- **`w:fitText`:** `@w:val` target width in twips; `@w:id` groups runs sharing one width slot.

## Section grid and direction

`w:sectPr/w:docGrid` exposes `@w:type` (`default`, `lines`, `linesAndChars`, `snapToChars`), `@w:linePitch` (twips between lines), and `@w:charSpace`. `w:pPr/w:snapToGrid` (default true) rounds line heights to the grid pitch.

`w:textDirection` on `w:sectPr` or `w:tcPr` accepts `lrTb`, `tbRl`, `btLr`, `lrTbV`, `tbRlV`, and `tbLrV` for column and cell progression.

## Viewer checklist

- Run `w:kinsoku`, `w:overflowPunct`, and `w:topLinePunct` before Latin wrapping.
- Snap lines to `w:docGrid` when `w:snapToGrid` is true.
- Lay out ruby using `w:hps` and `w:rubyAlign`, not only parent `w:sz`.
- Respect `w:textDirection` on sections and table cells.
- Expand `w:fitText` runs to their declared twip width only.