---
id: "omml/oi29500-math-paragraphs-settings"
title: "Office Math paragraphs and settings: MS-OI29500 notes for Word behaviour"
format: "Office Open XML Office Math (OMML)"
elements: ["m:oMath","m:oMathPara","m:dispDef","m:defJc","m:jc","m:interSp","m:intraSp","m:intLim","m:mathFont","m:postSp","m:preSp","m:smallFrac","m:wrapRight","m:wrapIndent","m:r","m:t","m:scr","m:sty","ST_Jc","ST_BreakBin"]
facts: ["omml.oi29500Para.disallowedForeignMarkupInMath","omml.oi29500Para.dispDefMathPrSwitch","omml.oi29500Para.defJcRequiredAttribute","omml.oi29500Para.jcParagraphJustification","omml.oi29500Para.mathPrSpacingIgnored","omml.oi29500Para.integralLimitDefaults","omml.oi29500Para.mathFontDocumentDefault","omml.oi29500Para.smallFracNestedFractions","omml.oi29500Para.oMathInlineStructure","omml.oi29500Para.oMathParaDisplayBlock","omml.oi29500Para.mathRunMarkupAndBreaks","omml.oi29500Para.scriptAndStyleAlphanumeric","omml.oi29500Para.mathTextWhitespace","omml.oi29500Para.stBreakBinOperatorSide"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Office Math paragraphs and settings

**What a viewer does with it:** place `oMath` and `oMathPara` only where Word opens files, apply document math settings that Word actually reads, and format runs and text like Word on save.

## Risky embedded markup

Ruby, comments, and legacy pict inside math are unstable and may prevent Word from opening the document.

## Document math properties

With `dispDef` off, `defJc`, margin fields, `wrapRight`, and `wrapIndent` fall back to paragraph settings. `defJc` always carries `val`. Omitted paragraph `jc` inherits `defJc`, not `centerGroup`. `centerGroup` centers within equation margins after left-aligning stacked lines.

`interSp`, `intraSp`, `postSp`, and `preSp` do not affect layout in Word. `intLim` sets integral limit positions for linear input and when `limLoc` is missing. `mathFont` is an authoring default with a 31-character name cap, not the loader font for saved equations. `smallFrac` only shrinks nested display fractions of certain types.

## Inline and display containers

Adjacent `oMath` blocks merge unless a Word line break sits between them. Nested `oMath`, math outside `oMath`, or `oMath` outside a paragraph break Word. `oMathPara` must live in a paragraph, cannot nest under math functions, and merges with neighbors in the same paragraph.

## Runs, text, and simple types

Math runs ignore WordprocessingML bold and italic for display but copy them into math `rPr` on save. Breaks are not allowed inside functions; tabs are ignored; track-change insert and delete markup is allowed. `scr` and `sty` map to math alphanumeric code points with roman and italic defaults and required `val`. `m:t` always keeps spaces. `ST_BreakBin` before and after refer to which side of the operator the break occupies.

## Viewer checklist

- Reject or warn on ruby, comments, and pict inside math when Word compatibility matters.
- Honor `dispDef`, `defJc`, and `jc` defaults; ignore unused spacing elements on `mathPr`.
- Keep `oMath` inline in paragraphs and host display math only in `oMathPara` without nesting.
- Normalize math-run typography on math `rPr`, preserve track changes, and always keep `m:t` spaces.
- Apply `smallFrac`, `intLim`, and `ST_BreakBin` with Word’s narrower scopes.