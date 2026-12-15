---
id: "wml/decorations-borders"
title: "Word run decorations, colors, highlights, and borders"
format: "OOXML WordprocessingML"
elements: ["w:u","w:strike","w:dstrike","w:vertAlign","w:color","w:highlight","w:shd","w:pBdr","w:tcBorders"]
facts: ["wml.rPr.underline","wml.rPr.strike","wml.rPr.vertAlign","wml.rPr.color","wml.rPr.highlight","wml.rPr.shd.precedence","wml.pBdr.edges","wml.border.nil-vs-none","wml.rPr.bdrVsPBdr","wml.shd.patterns","wml.align.verticalAndLine","wml.textDirection.flow","wml.rPr.emAndEffect","wml.pBdr.outsetAndHeaderBehindDocLayering","wml.decorations.viewer"]
tests: ["corpus/docx/t20-decorations-borders.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word decorations, colors, and borders

**What a viewer does with it:** paint run underlines, strikethroughs, emphasis marks, and text effects; shift superscript/subscript baselines; resolve colors, highlights, and pattern fills; coalesce paragraph/run borders; and apply line/cell vertical alignment and text flow direction.

## Run decorations, vertical alignment, and emphasis

`w:u/@w:val` selects one of 18 underline styles (`single`, `words`, `double`, `thick`, `dotted`, `dottedHeavy`, `dash`, `dashedHeavy`, `dashLong`, `dashLongHeavy`, `dotDash`, `dashDotHeavy`, `dotDotDash`, `dashDotDotHeavy`, `wave`, `wavyHeavy`, `wavyDouble`, `none`) with optional `w:color` (`RRGGBB` or `auto`) and `w:themeColor`/`w:themeTint`/`w:themeShade`. `w:strike` and `w:dstrike` toggle single and parallel double mid-glyph strikethrough lines.

`w:vertAlign` (`baseline`, `superscript`, `subscript`) shifts the baseline and scales down subscript/superscript glyphs without changing stored `w:sz`. `w:em` places emphasis marks (`none`, `dot`, `comma`, `circle`, `underDot`) per script direction, and `w:effect` selects animated text effects (`blinkBackground`, `lights`, `antsBlack`, `antsRed`, `shimmer`, `sparkle`, `none`).

## Color, highlight, and shading patterns

`w:color/@w:val` holds six hex digits (`RRGGBB` without `#`, normalized to `#RRGGBB`) or `auto`, with optional `w:themeColor`, `w:themeTint`, and `w:themeShade`. `w:highlight` accepts 16 named palette colors (`yellow`, `green`, `cyan`, `magenta`, `blue`, `red`, `darkBlue`, `darkCyan`, `darkGreen`, `darkMagenta`, `darkRed`, `darkYellow`, `darkGray`, `lightGray`, `black`, `white`) plus `none`. A non-`none` `w:highlight` overrides `w:shd` on the same run, while `w:highlight="none"` cancels an inherited highlight.

`w:shd` (on `w:rPr`, `w:pPr`, `w:tcPr`, `w:tblPr`) supports base fills (`nil`, `clear` for pure `w:fill`, `solid` for 100% `w:color`), stripe/cross patterns (`horzStripe`, `vertStripe`, `reverseDiagStripe`, `diagStripe`, `horzCross`, `diagCross`, `thinHorzStripe`, `thinVertStripe`, `thinReverseDiagStripe`, `thinDiagStripe`, `thinHorzCross`, `thinDiagCross`), and percentage blends (`pct5`, `pct10`, `pct12`, `pct15`, `pct20`, `pct25`, `pct30`, `pct35`, `pct37`, `pct40`, `pct45`, `pct50`, `pct55`, `pct60`, `pct62`, `pct65`, `pct70`, `pct75`, `pct80`, `pct85`, `pct87`, `pct90`, `pct95`) mixing `w:color` over `w:fill` alongside theme fill/color attributes.

## Borders, alignment, and text flow

`w:pBdr` edges (`top`, `left`, `bottom`, `right`, `between`, `bar`) differ from `w:tcBorders` edges (`top`, `start`, `bottom`, `end`, `insideH`, `insideV`, `tl2br`, `tr2bl`, plus Transitional `left`, `right`). Each border carries `w:val`, `w:sz` (eighth-points in `[2, 96]` = `0.25..12 pt` for line borders, or whole points in `[1, 31]` for art borders), `w:space` (points), `w:color`/`w:themeColor`/`Tint`/`Shade`, and `w:shadow`/`w:frame`. Direct `w:val="nil"` clears inherited style or table borders, whereas `none` draws no line. Adjacent runs with identical `w:rPr/w:bdr` merge into one inline box; consecutive paragraphs with identical `w:pBdr` coalesce into one shared frame, replacing inner bottom/top edges with `w:between` (ignoring `@w:space` on `w:between`). Paragraph borders (`w:pBdr`) outset from the paragraph content box by `w:space + lineWidth`, and header-anchored `behindDoc` objects (e.g. VML `v:textpath` `fitshape` watermarks) paint beneath body `behindDoc` layers.

`w:pPr/w:textAlignment` aligns line boxes (`top`, `center`, `baseline`, `bottom`, `auto` default), and `w:tcPr/w:vAlign` aligns cell contents (`top` default, `center`, `both`, `bottom`). `w:textDirection` (on `w:pPr`, `w:tcPr`, `w:sectPr`) defaults to `tb` (`lrTb`) and accepts Strict (`tb`, `rl`, `lr`, `tbV`, `rlV`, `lrV`) and Transitional (`lrTb`, `tbRl`, `btLr`, `lrTbV`, `tbRlV`, `tbLrV`) flow modes.

## Viewer checklist

- Interpret line-border `w:sz` as 1/8 pt in `[2, 96]` and art-border `w:sz` as whole points in `[1, 31]`.
- Resolve non-`none` `w:highlight` before `w:shd` when painting run backgrounds.
- Scale subscript/superscript glyphs during layout without mutating stored `w:sz`.
