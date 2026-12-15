---
id: "pdf/tagged-attributes-layout"
title: "PDF Tagged PDF layout attributes, Ruby/Warichu, table/list/PrintField, and /K children"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["Placement","WritingMode","TextAlign","LineHeight","TextDecorationType","Ruby","Warichu","RowSpan","ColSpan","Headers","Scope","ListNumbering","PrintField","ClassMap","IDTree","MCR","OBJR","ActualText","Alt","AF"]
facts: ["pdf.tagged.layoutPlacementWritingMode","pdf.tagged.layoutBoxModel","pdf.tagged.layoutInlineDecoration","pdf.tagged.layoutColumnsAndBBox","pdf.tagged.rubyAndWarichu","pdf.tagged.tableAttributes","pdf.tagged.listNumberingValues","pdf.tagged.printFieldAttributes","pdf.tagged.classMapAndRevision","pdf.tagged.idAndIdTree","pdf.tagged.kChildVariants","pdf.tagged.altActualTextExpansionLang","pdf.tagged.afMathMlPdf20"]
tests: ["corpus/pdf/d10-tagged-structure.pdf", "corpus/pdf/alloy-pdf-dangling-struct.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF Tagged PDF layout attributes, Ruby/Warichu, table/list/PrintField, and /K children

**What a viewer does with it:** resolve `/ClassMap` and `/A` structure attributes respecting `/R` revisions, lay out reflowable blocks/columns/Ruby/Warichu with `/O /Layout` properties, associate complex table headers via `/Headers`/`/Scope` and `/IDTree`, traverse all four `/K` child variants (`MCID`, `/MCR`, `/OBJR`, child `/StructElem`), and distinguish `/ActualText`, `/Alt`, `/E`, `/Lang`, and PDF 2.0 `/AF` MathML attachments.

## `/O /Layout` flow, box model, inline decoration, and Ruby/Warichu

- **Flow & writing mode**: `/Placement` (`Block`, `Inline`, `Before`, `Start`, `End`) and `/WritingMode` (`LrTb`, `RlTb`, `TbRl`, PDF 2.0 `TbLr`).
- **Box model & columns**: `/BackgroundColor`, `/BorderColor`, `/BorderStyle`, `/BorderThickness`, `/Padding`, `/SpaceBefore`, `/SpaceAfter`, `/StartIndent`, `/EndIndent`, `/TextIndent`, `/TextAlign`, `/BBox`, `/Width`, `/Height`, `/BlockAlign`, `/InlineAlign`, `/ColumnCount`, `/ColumnGap`, and `/ColumnWidths`.
- **Inline & East-Asian**: `/BaselineShift`, `/LineHeight`, `/TextDecorationType`, `/GlyphOrientationVertical`, `/Ruby` (`/RB`, `/RT`, `/RP`, `/RubyAlign`, `/RubyPosition`), and `/Warichu` (`/WT`, `/WP`).

## Table, List, and PrintField attributes

- **Table (`/O /Table`)**: `/RowSpan`, `/ColSpan`, `/Headers` (referencing `/ID` strings in `/IDTree`), `/Scope` (`Row`, `Column`, `Both`), `/Summary`, and PDF 2.0 `/Short`.
- **List (`/O /List`)**: `/ListNumbering` (`None`, `Disc`, `Circle`, `Square`, `Decimal`, `UpperRoman`, `LowerRoman`, `UpperAlpha`, `LowerAlpha`, plus PDF 2.0 `Ordered`, `Unordered`, `Description`).
- **PrintField (`/O /PrintField`)**: `/Role` (`rb`, `cb`, `pb`, `tv`), `/checked` (`on`, `off`, `neutral`), and `/Desc`.

## `/ClassMap`, `/K` children, accessibility text, and PDF 2.0 `/AF`

- **Classes & revisions**: `/StructElem /C` references `/StructTreeRoot /ClassMap` (overridden by direct `/A`); attribute objects with stale `/R` revision numbers are ignored.
- **`/K` child variants**: integer `MCID`, `/MCR` (explicit `/Pg` + `/MCID` + optional `/Stm`), `/OBJR` (annotations/XObjects), or nested `/StructElem`.
- **Text & semantics**: `/ActualText` replaces extracted characters, `/Alt` describes non-text figures, `/E` expands abbreviations, `/Lang` inherits BCP 47 tags, and PDF 2.0 `/AF` attaches machine-readable streams such as MathML to `/Formula`.

## Viewer checklist

- Apply `/C` class attributes before direct `/A` attributes and skip entries whose revision differs from `/R`.
- Handle `/MCR` and `/OBJR` children alongside integer MCIDs when mapping reading order and link annotations.
- Use `/ActualText` (never `/Alt`) for copy/paste and search; surface `/Alt`, `/Lang`, `/Headers`, and `/Formula /AF` MathML to assistive tech.
