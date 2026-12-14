---
id: "wml/decorations-borders"
title: "Word run decorations, colors, highlights, and borders"
format: "OOXML WordprocessingML"
elements: ["w:u","w:strike","w:dstrike","w:vertAlign","w:color","w:highlight","w:shd","w:pBdr","w:tcBorders"]
facts: ["wml.rPr.underline","wml.rPr.strike","wml.rPr.vertAlign","wml.rPr.color","wml.rPr.highlight","wml.rPr.shd.precedence","wml.pBdr.edges","wml.border.nil-vs-none","wml.decorations.viewer"]
tests: ["corpus/docx/t20-decorations-borders.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word decorations, colors, and borders

**What a viewer does with it:** paint run underlines and strikethrough lines, shift superscript/subscript baselines, normalize RGB colors, honor highlight precedence over run shading, and size border lines in eighth-points.

## Run decorations and vertical alignment

`w:u` controls underline styling (`single`, `double`, `dotted`, `dash`, `wave`, `none`) and an optional custom `w:color`. `w:strike` and `w:dstrike` behave like OOXML toggle switches for single and double mid-glyph strikethrough lines.

`w:vertAlign` shifts glyphs upward (`superscript`), downward (`subscript`), or back to normal (`baseline`), scaling font height automatically without changing the stored half-point `w:sz`.

## Foreground color, highlight, and shading

`w:color/@w:val` holds six hex digits (`RRGGBB` without a leading hash) or `auto` for application contrast color; optional theme tint/shade attributes adjust theme palette colors.

`w:highlight` accepts 17 named colors (`yellow`, `cyan`, `green`, ..., `white`, `none`). When a run carries both a non-`none` `w:highlight` and a `w:shd` fill, `w:highlight` wins (Word confirmation queued).

## Borders (`w:pBdr`, `w:tcBorders`)

Border edges (`top`, `bottom`, `left`, `right`, `between`, `bar`) specify style via `w:val`, thickness via `w:sz` in eighth-points (clamped to 2..96 = 0.25 pt..12 pt when nonzero), spacing in points (`w:space`), and RGB/auto `w:color`. Direct `w:val="nil"` cancels an inherited border, whereas `none` draws no stroke.

## Viewer checklist

- Convert border `w:sz` by dividing by 8 and clamp nonzero strokes to `[2, 96]` eighth-points.
- Resolve non-`none` `w:highlight` before `w:shd` when painting run backgrounds.
- Normalize hex colors to `#RRGGBB` and keep `auto` distinct from black `#000000`.
