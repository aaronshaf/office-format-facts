---
id: "dml/oi29500-text-paragraph-runs"
title: "DrawingML paragraph spacing, run defaults, fonts, list levels 3–8, and table borders: MS-OI29500 notes (Part 1 §21.1.2, §21.1.3)"
format: "Office Open XML DrawingML text (normAutofit, paragraph spacing, endParaRPr, defRPr, cs/ea/sym/buFont, list levels 3–8) and DrawingML table cell borders"
elements: ["normAutofit","spcAft","spcBef","endParaRPr","defRPr","cs","ea","sym","buFont","lvl3pPr","lvl4pPr","lvl5pPr","lvl6pPr","lvl7pPr","lvl8pPr","lnB","lnBlToTr","lnL","lnR","lnT","lnTlToBr"]
facts: ["dml.oi29500TextParagraphRuns.normAutofitOmissionByApp","dml.oi29500TextParagraphRuns.spcAftAnyAxisGap","dml.oi29500TextParagraphRuns.spcBefAnyAxisGap","dml.oi29500TextParagraphRuns.endParaRPrDefRPrOfficeDefaults","dml.oi29500TextParagraphRuns.endParaRPrDefRPrSkipLstStyleWalk","dml.oi29500TextParagraphRuns.scriptAndBulletFontPanoseIgnored","dml.oi29500TextParagraphRuns.scriptAndBulletFontTypeface","dml.oi29500TextParagraphRuns.scriptAndBulletFontCharsetHint","dml.oi29500TextParagraphRuns.scriptAndBulletFontPitchFamilyHint","dml.oi29500TextParagraphRuns.lvl3Through8OmittedDefaults","dml.oi29500TextParagraphRuns.lvl3Through8LvlAttributeIgnored","dml.oi29500TextParagraphRuns.tableBorderAlignDefault","dml.oi29500TextParagraphRuns.tableBorderCapDefault","dml.oi29500TextParagraphRuns.tableOuterBordersShareLnNotes","dml.oi29500TextParagraphRuns.tableDiagonalBordersShareLnNotes","dml.oi29500TextParagraphRuns.defRPrSzIsLiteral1800","dml.oi29500TextParagraphRuns.endParaRPrBaselineSign"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# DrawingML paragraph spacing, run defaults, fonts, and table borders

**What a viewer does with it:** resolve omitted normAutofit per application, apply paragraph spacing on the stacking axis, reuse rPr omitted-attribute defaults on endParaRPr and defRPr without the lstStyle walk, honor font substitution hints on cs/ea/sym/buFont, default list levels 3–8, and center/flat-cap table cell borders.

## Autofit and paragraph spacing

In PowerPoint, a missing normAutofit means autofit is off. Word and Excel instead walk the text-style hierarchy.

spcAft is trailing space after a paragraph, and spcBef is leading space before it. Neither is restricted to a vertical gap: when text is stacked sideways, the same amounts apply along that axis.

## End-of-paragraph and default run properties

endParaRPr and defRPr share the rPr omitted-attribute defaults (kerning off, smart-clean on, size 1800, proofing allowed, cap none, baseline 0 with minus for subscript and plus for superscript). They do not share the rPr lstStyle / slide-master inheritance walk.

A missing sz on defRPr itself is 1800 hundredths of a point; do not chase another default-run element. A missing endParaRPr baseline is 0.

## Complex-script, East Asian, symbol, and bullet fonts

These four font elements follow the latin Office notes:

- panose is unused.
- typeface is used when the face is installed; otherwise substitution runs.
- charset is a substitution hint. Keep the stored byte when the font is missing. The byte map is `dml.oi29500TextBody.fontCharsetValues`.
- pitchFamily packs family in the high nibble and pitch in the low nibble. Keep the stored byte when the font is missing. The nibble map is `dml.oi29500TextBody.fontPitchFamilyValues`.

## List levels 3 through 8

lvl3pPr through lvl8pPr use the same omitted defaults as level 1: marL 0, indent 0, defTabSz 914400 EMU, eaLnBrk on, hangingPunct on, latinLnBrk off. The lvl attribute on those elements is ignored; the element name already picks the level.

## Table cell borders

lnB, lnL, lnR, lnT, lnBlToTr, and lnTlToBr share only the outline notes for algn and cap: omitted algn is ctr, omitted cap is flat. Do not import the other outline notes (run-property arrowhead ignores, chartex swaps, hairline width, or omitted fill as solid).

## Viewer checklist

- Branch omitted normAutofit by application: PowerPoint off, Word/Excel style chain.
- Place spcAft / spcBef on the stacking axis.
- Apply rPr defaults to endParaRPr and defRPr; skip their inheritance walk.
- Ignore panose on cs, ea, sym, and buFont; use typeface, charset, and pitchFamily as on latin.
- Default list levels 3–8 like level 1, and drop their lvl attribute.
- Center and flat-cap table cell borders, including diagonals.
