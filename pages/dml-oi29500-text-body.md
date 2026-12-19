---
id: "dml/oi29500-text-body"
title: "DrawingML text body, paragraphs, runs, fonts, hyperlinks, lists, and tables: MS-OI29500 notes (Part 1 §21.1.2, §21.1.3)"
format: "Office Open XML DrawingML text bodies (body properties, paragraphs, text runs, fonts, hyperlinks, bullets, list levels) and DrawingML tables (3-D cell properties, grid columns, merges, row and cell sizes)"
elements: ["bodyPr","spAutoFit","defPPr","pPr","p","lnSpc","fld","rPr","r","uFillTx","uLn","latin","cs","ea","sym","buFont","font","hlinkClick","hlinkHover","hlinkMouseOver","buSzPct","buSzPts","lvl1pPr","lvl9pPr","cell3D","gridCol","tableStyleId","tbl","tblGrid","tc","tr","ST_TextFontScalePercent","ST_TextSpacingPercent"]
facts: ["dml.oi29500TextBody.percentLiteralReadBothWriteThousandths","dml.oi29500TextBody.bodyPrImpliedFalseFlags","dml.oi29500TextBody.bodyPrAttributeInheritance","dml.oi29500TextBody.bodyPrWordRotBuildGate","dml.oi29500TextBody.spAutoFitResizesShape","dml.oi29500TextBody.defPPrIgnoredParagraphFallback","dml.oi29500TextBody.pPrInheritanceOrder","dml.oi29500TextBody.lnSpcVerticalForVerticalText","dml.oi29500TextBody.fldTypeAttributeFreeText","dml.oi29500TextBody.fldReservedValueSets","dml.oi29500TextBody.rPrOfficeDefaults","dml.oi29500TextBody.rPrInheritanceAndDefRPrFallback","dml.oi29500TextBody.underlineFillAndStrokeScope","dml.oi29500TextBody.buSzValRequired","dml.oi29500TextBody.fontPanoseIgnoredTypefaceUsed","dml.oi29500TextBody.fontCharsetValues","dml.oi29500TextBody.fontPitchFamilyValues","dml.oi29500TextBody.hlinkActionAttributeValues","dml.oi29500TextBody.lvlNpPrDefaultsAndLevelIgnored","dml.oi29500TextBody.cell3DDefaults","dml.oi29500TextBody.gridColWidthMinimum","dml.oi29500TextBody.tableStyleIdInvalidNoStyle","dml.oi29500TextBody.tblDimensionAndRowCellCounts","dml.oi29500TextBody.tblMergeGeometryRules","dml.oi29500TextBody.tblMergeBorderRules","dml.oi29500TextBody.tcSpanBounds","dml.oi29500TextBody.tcHMergeVMergeFlags","dml.oi29500TextBody.trHeightRules"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# DrawingML text bodies, runs, fonts, lists, and tables

**What a viewer does with it:** resolve body, paragraph, and run attributes through Office's inheritance chain, read percentages in both spellings, map font charset and pitch-family bytes for substitution, dispatch hyperlink actions, apply Office's list-level defaults, and enforce table grid, merge, and size rules.

## Body properties and autofit

Omitted anchorCtr, forceAA, fromWordArt, and rtlCol on bodyPr are false. Any other omitted bodyPr attribute is resolved through the theme's txDef, lnDef, and spDef children, then (in PowerPoint) the slide master, and finally the built-in default. Word does not evaluate rot on text in builds older than 15609.10000 on Windows or 65.22080801 on Mac.

spAutoFit makes Office resize the shape to hold its text, rather than scaling the text to fit the shape. Autofit omission rules are covered in the PresentationML layout notes.

## Paragraphs and line spacing

defPPr is ignored for paragraph formatting. A paragraph with no properties falls back to the matching level child of lstStyle. pPr attributes resolve through the local list style, the theme list style, the slide master (PowerPoint only), and then the element default.

lnSpc sets vertical spacing for horizontal text and horizontal spacing for vertical text.

## Fields

The type attribute of fld is free text; a generating application may store any string that should be refreshed before rendering. The reserved names are the same family in both Office versions, with differences at the edges:

- Shared: slidenum, datetime, and datetime1 through datetime13.
- Office 2010 only: datetimeFigureOut, which is equivalent to datetime1.
- Office 2013 only: uaqdatetime1 through uaqdatetime7, which use the Umm al-Qura calendar.

## Run properties

When an rPr omits an attribute, Office uses: no kerning, smart-clean on, 18-point size, proofing not suppressed, no caps, and baseline 0. A negative baseline is subscript and a positive one is superscript.

Missing run attributes resolve through lstStyle levels (local first, then the theme), then the slide master in PowerPoint, then the rPr defaults. Office does not substitute defRPr for a run without properties.

uFillTx makes the underline fill match the text run in full. On uLn, tailEnd, headEnd, and cap are ignored inside a run.

## Fonts and bullets

Office does not implement the panose attribute. The typeface is used for all text when that font is installed; substitution logic handles the missing case. The same applies to the cs, ea, sym, buFont, and font elements.

The charset byte is a substitution hint. Its values are:

- 0x00 ANSI (iso-8859-1); 0x01 default; 0x02 symbol, which maps U+0000 to U+00FF onto the font's private-use range.
- 0x4D Macintosh Standard Roman; 0x80 Shift_JIS; 0x81 Hangul; 0x82 Johab; 0x86 GBK; 0x88 Big5.
- 0xA1 Greek (1253); 0xA2 Turkish (8859-9); 0xA3 Vietnamese (1258); 0xB1 Hebrew (1255); 0xB2 Arabic (1256); 0xBA Baltic (1257); 0xCC Russian (1251); 0xDE Thai (874); 0xEE Eastern European (1250).
- 0xFF OEM set not defined by the standard. Any other value is application-defined and may be ignored.

The pitchFamily byte packs two fields. The high nibble is the family (0 unknown, 1 roman, 2 swiss, 3 modern, 4 script, 5 decorative); the low nibble is the pitch (0 default, 1 fixed, 2 variable). Both values are read from the installed font when it is present, and left as stored when it is not.

buSzPct and buSzPts both require val.

## Hyperlink actions

The action attribute on hlinkClick accepts any string. PowerPoint reserves `ppaction://` values: custom shows (with or without return), external files and presentations (both through an r:id), slide jumps (end, first, last, last viewed, next, previous, or a numbered slide), a slide part through r:id, a macro, an external program through r:id, noaction (which still honors highlight and snd), media playback, and OLE verbs by index. hlinkHover and hlinkMouseOver follow the same rules.

## List levels

For pPr, defPPr, and lvl1pPr through lvl9pPr, omitted attributes default to: marL 0, indent 0, defTabSz 914400 EMU, eaLnBrk on, hangingPunct on, and latinLnBrk off. The lvl attribute is ignored when it appears on lvl1pPr through lvl9pPr.

## Table cells, grids, and merges

cell3D defaults prstMaterial to dkEdge. When lightRig is absent, its rig value is treated as flood.

A gridCol width must be at least the cell's left and right margins (from tcPr) plus two points for each cell in the column; a point is 12700 EMU.

An unknown or invalid tableStyleId means no table style is applied.

A table has 1 to 1000 rows and 1 to 1000 gridCol children in tblGrid. Each row has as many cells as there are grid columns.

Merges use the top-left cell's gridSpan and rowSpan as the merged width and height. In the merge's first row, every cell shares the anchor's rowSpan and has gridSpan 1 except the anchor; in its first column, every cell shares the anchor's gridSpan and has rowSpan 1 except the anchor; all others are 1 and 1. Merges may not overlap. The interior borders shared by neighboring merges must agree; lnL and lnT are ignored on interior borders.

For tc, rowSpan and gridSpan are at least 1, and bounded by the room left from the cell's position to the table edge: a cell in row r of R rows spans at most R minus r plus 1 rows, and the same rule applies to columns. hMerge is false on the first column of a merge and true elsewhere in it; vMerge is false on the first row and true elsewhere.

A tr height is in EMU and non-negative. It is either 0 or at least the row's minimal height (the cell margins plus two points per cell), and it must not exceed 0x3FFFFFFF.

**Open question:** the tr note's lower bound for cells per row reads "greater than 1", while the tbl and tblGrid notes allow one column. The fact carries a `needs` marker until someone confirms whether Office accepts a one-column table.

## Viewer checklist

- Use the bodyPr and pPr inheritance chains; do not substitute defPPr or defRPr.
- Accept both percent spellings for ST_TextFontScalePercent and ST_TextSpacingPercent; write thousandths.
- Map charset and pitchFamily bytes to substitution hints; keep stored values when the font is missing.
- Dispatch `ppaction://` hyperlink actions by name; treat other strings as opaque.
- Apply list-level and rPr defaults exactly as listed above.
- Validate table row and column counts, merge geometry, merge borders, and span bounds before layout.
- Hold the one-column table question open until confirmed.
