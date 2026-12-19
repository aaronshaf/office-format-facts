---
id: "wml/oi29500-table-styles"
title: "WordprocessingML table styles: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:pPr","w:rPr","w:tblPr","w:tblStyleColBandSize","w:tblStylePr","w:tblStyleRowBandSize","w:tcPr","w:trPr","w:style"]
facts: ["wml.oi29500TableStyles.condPPrDroppedChildren","wml.oi29500TableStyles.condPPrMayFailOpen","wml.oi29500TableStyles.condRPrDroppedChildren","wml.oi29500TableStyles.condTblPrDroppedChildren","wml.oi29500TableStyles.styleTblPrDroppedChildren","wml.oi29500TableStyles.colBandSize","wml.oi29500TableStyles.condFormatPrecedence","wml.oi29500TableStyles.rowBandSize","wml.oi29500TableStyles.tcPrRowWide","wml.oi29500TableStyles.condTcPrDroppedChildren","wml.oi29500TableStyles.styleTcPrDroppedAndBorders","wml.oi29500TableStyles.condTrPrDroppedAndHidden","wml.oi29500TableStyles.styleTrPrDroppedAndHidden","wml.oi29500TableStyles.paraToggleReset","wml.oi29500TableStyles.paraStylePPrDropped","wml.oi29500TableStyles.paraStylePPrMayFailOpen","wml.oi29500TableStyles.charStyleRPrDropped"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML table styles

**What a viewer does with it:** apply table-style conditional formatting and related paragraph/run style property bags the way Word accepts them, including band sizes and which children are dropped.

## Conditional paragraph and run bags

On `tblStylePr` `pPr`, Word drops `rPr`, `sectPr`, `pStyle`, `divId`, and `cnfStyle`. `framePr`, `textDirection`, and `suppressOverlap` are also rejected there and can make Word refuse the file.

On `tblStylePr` `rPr`, Word drops `rStyle`, `rtl`, `highlight`, `cs`, `oMath`, and `rPrChange`.

## Table property bags and band sizes

On conditional `tblPr`, Word drops `tblW`, `tblStyle`, `tblLook`, `tblLayout`, `bidiVisual`, `tblOverlap`, `tblpPr`, `tblStyleColBandSize`, and `tblStyleRowBandSize`. On the table style's whole-table `tblPr`, the same list applies except the two band-size elements.

`tblStyleColBandSize` and `tblStyleRowBandSize` `val` are 0..3. A missing value behaves as 0, not 1. Zero turns that banding off.

`tblStylePr` layers stack so later ones override earlier ones: odd then even row stripes, odd then even column stripes, opening then closing column, opening then closing row, then the four corners.

## Cell and row bags

On conditional `tcPr`, `vAlign`, `noWrap`, and `tcMar` always paint the whole row, even when the parent region is a column or a single cell. Word drops merge, width, direction, revision, and change children on both conditional and whole-table `tcPr`. `tcBorders` is not accepted on table-wide cell properties in a table style.

On both conditional and whole-table `trPr`, `hidden` is ignored, and Word drops `trHeight`, `ins`, `del`, `divId`, `cnfStyle`, `gridBefore`, `gridAfter`, `wBefore`, `wAfter`, and `trPrChange`.

## Paragraph styles and style rPr

A toggle in a paragraph style assigns its value instead of flipping the prior layer; a 1 forces the property on.

On a paragraph style's `pPr`, Word drops `rPr`, `sectPr`, `pStyle`, `divId`, and `cnfStyle`. `framePr`, `textDirection`, and `suppressOverlap` there can make Word refuse the file.

On style `rPr` (17.7.9.1), Word drops `rStyle`, `rtl`, `highlight`, `cs`, and `oMath`.

## Viewer checklist

- Drop the listed children under table-style `pPr`, `rPr`, `tblPr`, `tcPr`, and `trPr`; treat `framePr` / `textDirection` / `suppressOverlap` on style `pPr` as a possible load failure.
- Default missing band sizes to 0 and skip that banding when the size is 0; clamp to 0..3.
- Apply `tblStylePr` in the stripe-column-row-corner stack, later winning.
- Paint `vAlign`, `noWrap`, and `tcMar` across the whole row even for column or cell regions.
- Ignore `hidden` on table-style `trPr` and `tcBorders` on table-wide cell properties.
- Treat paragraph-style toggles as assignments, not flips.
