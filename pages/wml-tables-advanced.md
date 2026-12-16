---
id: "wml/tables-advanced"
title: "Word table headers, row height rules, border precedence, and nesting"
format: "OOXML WordprocessingML"
elements: ["w:tblLook","w:tblBorders","w:tcBorders","w:cantSplit","w:tblHeader","w:trHeight","w:tblCellMar","w:tcMar"]
facts: ["wml.tblLook.flags","wml.tblBorders.conflict","wml.trPr.cantSplit","wml.trPr.tblHeader","wml.trPr.trHeight","wml.tblCellMar.defaults","wml.tbl.nested","wml.tblStyle.banding","wml.tbl.cnfStyle","wml.tblLayout.mode","wml.tblpPr.floating","wml.tcPr.fitAndWrap","wml.tblAdv.viewer","wml.tcPr.noWrapContentBox","wml.tblStyle.directTcPrDefaults","wml.tblCellMar.ignoredPctAndAuto"]
tests: ["corpus/docx/t25-advanced-tables.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word advanced table rules

**What a viewer does with it:** resolve conditional style bands, cell-over-table borders, row pagination/height rules, fixed vs autofit layout modes, floating table anchors, and nested tables inside cells.

## Conditional look, banding, and borders

`w:tblStyle/@w:val` on `w:tblPr` binds a table to `w:style[@w:type="table"]`, whose `w:tblStylePr` children override formatting for `wholeTable`, `firstRow`, `lastRow`, `firstCol`, `lastCol`, `band1Vert`, `band2Vert`, `band1Horz`, `band2Horz`, `neCell`, `nwCell`, `seCell`, and `swCell` (`w:tblStyleRowBandSize` and `w:tblStyleColBandSize` default to `1` per stripe). A table style's own direct `w:tcPr` child supplies whole-table default cell properties (`w:shd`, `w:tcBorders`, `w:tcMar`) independently of conditional `w:tblStylePr` blocks.

`w:tblLook` activates those conditional regions via explicit boolean attributes (`w:firstRow`, `w:lastRow`, `w:firstColumn`, `w:lastColumn`, `w:noHBand`, `w:noVBand`), which supersede the Transitional `@w:val` hex bitmask (`0x0020`, `0x0040`, `0x0080`, `0x0100`, `0x0200`, `0x0400`). When omitted, the spec defaults to `0x0000` (banding enabled), whereas Word defaults to `0x04A0` (`firstRow`, `firstColumn`, `noVBand`). Row and cell `w:cnfStyle` elements record the 12 resolved condition flags (`firstRow`, `lastRow`, `firstColumn`, `lastColumn`, `oddVBand`, `evenVBand`, `oddHBand`, `evenHBand`, `firstRowFirstColumn`, `firstRowLastColumn`, `lastRowFirstColumn`, `lastRowLastColumn`), superseding Transitional 12-character `'0'`/`'1'` `@w:val` bitstrings.

Cell-level `w:tcBorders` always beats table-level `w:tblBorders` (and `w:tblPrEx/w:tblBorders`) across outer (`top`, `bottom`, `left`, `right`) and interior (`insideH`, `insideV`) strokes; `w:val="nil"` clears an inherited stroke. Cell-level `w:tcMar` twip edges similarly override `w:tblCellMar` defaults; `ST_TblWidth` values `pct` and `auto` on `w:tblCellMar` or `w:tcMar` are ignored as cell padding.

## Layout modes, floating tables, and cell fitting

`w:tblLayout/@w:type` (inside `w:tblPr` or `w:tblPrEx`) selects `autofit` (default, sizing columns dynamically from content metrics within `w:tblW`) or `fixed` (locking column widths from `w:tblGrid` and `w:tcW` without expanding for wide text).

Floating tables use `w:tblpPr` to anchor horizontally (`w:horzAnchor`: `text`, `margin`, `page`) and vertically (`w:vertAnchor`: `text`, `margin`, `page`) via twip coordinates (`w:tblpX`, `w:tblpY`) or relative alignment (`w:tblpXSpec`, `w:tblpYSpec`), with twip clearance (`w:leftFromText`, `w:rightFromText`, `w:topFromText`, `w:bottomFromText`) and `w:tblOverlap` (`never` or `overlap`). On `w:tcPr`, `w:tcFitText` scales glyph advance/spacing for single-line fit, `w:noWrap` disables word wrapping (testing fit against the cell's inner content box inside `w:tcMar` rather than the outer `w:tblGrid` edge), and `w:hideMark` excludes a trailing empty cell paragraph mark from row height.

## Pagination, row heights, and nesting

- `w:trPr/w:tblHeader` repeats contiguous rows starting at row 0 on every continuation page; non-leading rows marked `tblHeader` are ignored.
- `w:trPr/w:cantSplit` keeps a single table row intact on one page.
- `w:trPr/w:trHeight` computes height from `w:val` (twips) and `w:hRule`: `exact` locks height and clips overflow, `atLeast` uses `max(val, content)`, and `auto` fits content freely.
- Nested `w:tbl` blocks sit directly inside parent `w:tc` cells sized to the parent inner width and require a trailing sibling `w:p` (commonly `<w:p/>`) before `</w:tc>` in Word.

## Viewer checklist

- Paint `w:tcBorders` ahead of `w:tblBorders` (`insideH`/`insideV`/outer), read baseline `w:style[@w:type="table"]/w:tcPr` defaults before conditional `w:tblStylePr` bands, and ignore `pct`/`auto` on `w:tblCellMar`/`w:tcMar`.
- Repeat only the leading contiguous prefix of `w:tblHeader` rows across page breaks.
- Respect `w:trHeight/@w:hRule` (`exact`, `atLeast`, `auto`), `w:tblLayout/@w:type` (`fixed`, `autofit`), and `w:noWrap` fit inside `w:tcMar`.
