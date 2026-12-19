---
id: "wml/oi29500-table-layout-widths-cells"
title: "WordprocessingML table layout, widths, and cells: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:tblCellSpacing","w:tblInd","w:tblLayout","w:tblLook","w:tblOverlap","w:tblpPr","w:tblPr","w:tblStyle","w:tblW","w:tc","w:tcBorders","w:tcFitText","w:tcW","w:textDirection","w:tl2br","w:tr2bl","w:top","w:tr","w:trHeight","w:vAlign","w:vMerge","w:wAfter","w:wBefore","CT_TblWidth"]
facts: ["wml.oi29500Tbl.cellSpacingWidthDefault","wml.oi29500Tbl.tblIndJustification","wml.oi29500Tbl.firstRowExceptionScope","wml.oi29500Tbl.tblLookDefaultsAndCorners","wml.oi29500Tbl.tblpPrPositioning","wml.oi29500Tbl.tblpPrRangeOffset","wml.oi29500Tbl.zeroNilWidthsAsAuto","wml.oi29500Tbl.tblWidthValues","wml.oi29500Tbl.structuralLimits","wml.oi29500Tbl.ignoredChildren","wml.oi29500Tbl.tcBordersLookup","wml.oi29500Tbl.tcBordersConflict","wml.oi29500Tbl.cellRenderingDefaults","wml.oi29500Tbl.diagonalBorderStyles","wml.oi29500Tbl.cellTopMarginNil","wml.oi29500Tbl.trHeightRules","wml.oi29500Tbl.wBeforeGridColumns","wml.oi29500Tbl.crossReferenceLayout"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML table layout, widths, and cells

**What a viewer does with it:** resolve table positioning, widths, indents, cell borders, and row heights using Word's rules, which differ from the spec in several places that change layout.

## Spacing, indents, and layout exceptions

Percentage or auto cell spacing counts as zero. `tblInd` is honoured even when the table is not left-justified. Table-level exception properties (indent, layout, preferred width) count only when they sit on the first row, where they apply to the whole table. A missing `tblLayout` takes the layout default from the parent table rather than autofit.

## Table look and floating positions

When `tblLook` is absent Word assumes the option bitmask `0x04A0`, not zero. The four corner cells (where a header or total row meets a first or last column) can be styled on their own. Word reads the transitional `val` attribute only when none of the specific option attributes appear.

Floating tables (`tblpPr`) measure horizontal position from the left edge in every paragraph direction, and default to margin vertically and text horizontally. The properties are ignored when all attributes are absent, when the table sits inside a textbox, footnote, endnote or comment, or when both offsets are zero with a text horizontal anchor and a non-text vertical anchor. Distances are limited to 0 through 32767, and Word shifts stored offsets by one twentieth of a point on save and reverses the shift on load.

## Widths

A width of `0` or a `nil` type is read as auto for tables and cells. `CT_TblWidth` with type `pct` treats a bare number as fiftieths of a percent, while a value carrying a percent sign ignores the type and reads as whole percent. Widths other than `tblInd` must be non-negative. A `dxa` value with a unit suffix is honoured on load, though Word may write it back in twips.

## Structure limits and ignored children

A row may hold at most 63 cells, and a row with more is treated as invalid. A row with no content beyond its row properties is corrupt. A cell must contain a paragraph in the right position or Word will not open the file. `tblStyle` values are capped at 253 characters. Band size elements are not accepted inside `tblPr`, and the `id` attribute on `tc` is ignored.

## Cell borders and conflicts

A cell border is found by checking the cell, then the table style, then the table-level exceptions, then the table-level borders. With nonzero cell spacing, every border is drawn. With zero spacing, adjacent borders are compared by weight, which depends on width in eighths of a point and the style. Dotted and dashed styles weigh 1. Ties follow a fixed style precedence list, then colour brightness, then reading order.

Diagonal borders (`tl2br`, `tr2bl`) render as one solid line for most styles; dotted, dashed, dashSmallGap, dotDash, dotDotDash and double are the styles Word treats differently. An absent diagonal uses the table style.

## Cell rendering and rows

`tcFitText` fits only the first paragraph and also narrows glyphs, not just spacing. Missing `textDirection` defaults to `lrTb`. `vAlign` supports only top, center and bottom. A `top` margin exception whose type is `nil` is ignored.

A `trHeight` without an `hRule` is `atLeast` in Word, the `val` tops out at 31680, and an `exact` row cannot have a zero height. An exact row height in Word is the stated height plus the tallest bottom cell padding in that row. `wBefore` applies to the leading `gridBefore` columns, not the trailing ones.

## Viewer checklist

- Use 0x04A0 as the default `tblLook` bitmask and style the four corner cells separately.
- Read table-level exception properties from the first row only.
- Parse `CT_TblWidth` by checking for a percent sign before reading `w`.
- Clamp `tblpPr` distances to 0..32767 and undo the one-twentieth-point offset.
- Resolve edge borders in the cell, style, exception, table order, then weight them when spacing is zero.
- Reject rows over 63 cells, rows without content, and cells without paragraphs.
