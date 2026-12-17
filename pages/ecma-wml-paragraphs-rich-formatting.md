---
id: "ecma/wml-paragraphs-rich-formatting"
title: "WordprocessingML paragraphs and runs (ECMA-376 Part 1 §17.3)"
format: "OOXML"
elements: ["w:p","w:pPr","w:r","w:rPr","w:t","w:br","w:tab","w:drawing","w:hyperlink"]
facts: ["ecma.wmlParaRun.chapterRole","ecma.wmlParaRun.textInManyContexts","ecma.wmlParaRun.paragraphAsBasis","ecma.wmlParaRun.blockLevelUnit","ecma.wmlParaRun.paragraphElementRef","ecma.wmlParaRun.pPrContainer","ecma.wmlParaRun.pPrPropertyCategories","ecma.wmlParaRun.justificationIsParagraphLevel","ecma.wmlParaRun.pPrStyleHook","ecma.wmlParaRun.runGrouping","ecma.wmlParaRun.runElementRef","ecma.wmlParaRun.rPrContainer","ecma.wmlParaRun.rPrPropertyExamples","ecma.wmlParaRun.characterFormattingOnRun","ecma.wmlParaRun.paragraphMarkRPr","ecma.wmlParaRun.runContentSet","ecma.wmlParaRun.textElement","ecma.wmlParaRun.xmlSpaceSignificance","ecma.wmlParaRun.multipleRunsPerParagraph","ecma.wmlParaRun.hyperlinkSiblingRuns","ecma.wmlParaRun.fieldRuns","ecma.wmlParaRun.breakRunContent","ecma.wmlParaRun.tabRunContent","ecma.wmlParaRun.drawingInline","ecma.wmlParaRun.symRunContent","ecma.wmlParaRun.ctParagraphType","ecma.wmlParaRun.ctRunType","ecma.wmlParaRun.ctTextType","ecma.wmlParaRun.runsChapterRef","ecma.wmlParaRun.runContentChapterRef","ecma.wmlParaRun.paragraphsChapterRef","ecma.wmlParaRun.layeredFormattingModel","ecma.wmlParaRun.stylePipeline","ecma.wmlParaRun.tableCellParagraphs","ecma.wmlParaRun.textboxParagraphs","ecma.wmlParaRun.emptyRunAllowed","ecma.wmlParaRun.revisionIdsOnP","ecma.wmlParaRun.informativeIllustrations","ecma.wmlParaRun.runInnerOrder","ecma.wmlParaRun.numberingHooks"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Paragraphs and rich formatting

**What a viewer does with it:** treat every `w:p` as a block box, merge paragraph styles and `pPr`, then walk run children while resolving character styles and `rPr` before shaping each run-content token.

## Layered properties

Document text may live in the main body, table cells, or shape text bodies, but the carrier is always the **paragraph** element. Block layout starts a new line at each paragraph boundary.

**Paragraph properties** live in optional `pPr` ahead of inline content. They govern alignment, spacing, borders, direction, hyphenation, widow/orphan rules, numbering hooks, and similar line-box behavior. **Justification** is paragraph-scoped.

**Runs** group characters that share effective formatting. Each **run** begins with optional **run properties**, then **run content** such as text, tabs, breaks, symbols, fields, or drawings. Bold, italic, font, and underline belong on runs, not on `pPr`, except when `pPr` carries a paragraph-mark `rPr` default.

## Run content and text

Plain readable characters normally sit in **text** nodes inside runs. Because XML can normalize whitespace, producers set **xml:space** when leading or trailing spaces must be preserved.

Hyperlinks, fields, and drawings can sit between runs while still inheriting the same paragraph property block. Line breaks inside a paragraph come from break run content, not from starting a new `p`.

## Styles and hosting contexts

Load package **styles** before flowing paragraphs so `pStyle` and `rStyle` merge into `pPr` and `rPr`. Table and text-box hosts add outer layout shells but reuse the same paragraph-and-run engine.

Annex A complex types **CT_P**, **CT_R**, and the text type formalize element order: properties first, then content particles, for both paragraphs and runs.