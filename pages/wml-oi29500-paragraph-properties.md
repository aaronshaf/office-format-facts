---
id: "wml/oi29500-paragraph-properties"
title: "WordprocessingML paragraph properties: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:bar","w:between","w:bottom","w:cnfStyle","w:divId","w:framePr","w:ind","w:jc","w:keepLines","w:kinsoku","w:left","w:mirrorIndents","w:numPr","w:outlineLvl","w:overflowPunct","w:p","w:pPr","w:pStyle","w:right","w:rPr","w:shd","w:spacing","w:tab","w:textboxTightWrap","w:textDirection","w:top","w:topLinePunct","w:widowControl","w:wordWrap"]
facts: ["wml.oi29500Para.borderDefaults","wml.oi29500Para.cnfStyleValFallback","wml.oi29500Para.divIdZero","wml.oi29500Para.framePr","wml.oi29500Para.indCharUnits","wml.oi29500Para.jcDefaultLeft","wml.oi29500Para.ignoredInsideTables","wml.oi29500Para.kinsokuOverflowPunct","wml.oi29500Para.numPrIlvlInStyle","wml.oi29500Para.outlineLvlHeadings","wml.oi29500Para.previousPropertyCopy","wml.oi29500Para.paraMarkListFormatting","wml.oi29500Para.spacingLineUnits","wml.oi29500Para.tabPosRange","wml.oi29500Para.textboxTightWrap","wml.oi29500Para.textDirectionFrameOnly","wml.oi29500Para.eastAsianLineBreak","wml.oi29500Para.crossReferenceOnly"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML paragraph properties

**What a viewer does with it:** apply Word's paragraph-property readings for borders, frames, indents, numbering, East Asian line breaking, and revision snapshots so laid-out paragraphs match Word.

## Borders, conditional format, and divisions

Missing paragraph-border `color` is `auto`. Missing `sz` and `space` are both `0`. Those defaults cover `bar`, `between`, `bottom`, `left`, `right`, and `top`.

`cnfStyle` uses the individual conditional-format flags when they are present; only if none of them appear does Word read the Transitional extra `val` from ISO/IEC 29500 Part 4 clause 14.3.1.1. A `divId` of `0` is out of range.

## Text frames

`framePr` line count is kept in 1..10 and height in 1..31680 twips. Height `0` means auto. Horizontal origin is the left edge in LTR and RTL. Missing `hAnchor` and `vAnchor` are `text`, not `page`. When height is not `0`, a missing `hRule` is `atLeast`.

## Indents, alignment, and table exceptions

While merging `ind` through the style chain, a character-unit indent of `0` is dropped together with earlier character-unit indents of the same family. An earlier nonzero character-unit indent replaces a matching twip indent.

If no `jc` appears in the style chain, Word left-aligns the paragraph.

Inside a table, Word does not honour `keepLines`, `widowControl`, or `mirrorIndents`. Combined with a hanging indent, `mirrorIndents` also lines the hanging indent up to the left margin on odd pages.

## East Asian breaking, numbering, and outline level

`kinsoku` also covers Korean, not only the three Chinese/Japanese scripts named by ISO/IEC 29500. `overflowPunct` uses a closed, per-script punctuation inventory (Simplified Chinese, Traditional Chinese, Japanese, Korean). When both flags disagree about the same character, `overflowPunct` wins.

A style-level `numPr`/`ilvl` is still consumed, and the numbering that results is not specified. For styles `Heading1`..`Heading9`, Word ignores a stored `outlineLvl` and uses ranks 1..9.

## Previous properties, list marks, and spacing

The previous-paragraph-properties snapshot copies `cnfStyle` and `divId` from the live paragraph. The previous-run-properties snapshot on the paragraph mark copies revision stamps and the `oMath` flag from the live mark. Run properties on a list item's paragraph mark restyle the mark and the numbering glyph, not the item body or later runs.

An earlier nonzero `beforeLines`/`afterLines` replaces a matching twip `before`/`after`. Custom tab `pos` is clamped to -31680..31680 twips.

## Tight wrap, direction, and line-start punctuation

On open, every `textboxTightWrap` value becomes `allLines`. Paragraph `textDirection` is consulted only inside a text frame.

Start-of-line punctuation squeeze (`topLinePunct`) applies only to Japanese, Korean, Simplified Chinese, and Traditional Chinese runs. Character-level wrapping (`wordWrap`) applies only to space-delimited writing systems, and Korean wrapping also requires Korean text in the paragraph.

## Viewer checklist

- Default paragraph borders to auto colour and zero size/padding.
- Clamp `framePr` and measure float origin from the left with text anchors.
- Skip keep-together, widow control, and mirrored indents inside tables.
- Let `overflowPunct` beat `kinsoku`, and include Korean in both East Asian features that Word extends.
- Do not copy paragraph-mark `rPr` onto list-item body text.
