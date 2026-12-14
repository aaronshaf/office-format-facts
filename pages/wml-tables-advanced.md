---
id: "wml/tables-advanced"
title: "Word table headers, row height rules, border precedence, and nesting"
format: "OOXML WordprocessingML"
elements: ["w:tblLook","w:tblBorders","w:tcBorders","w:cantSplit","w:tblHeader","w:trHeight","w:tblCellMar","w:tcMar"]
facts: ["wml.tblLook.flags","wml.tblBorders.conflict","wml.trPr.cantSplit","wml.trPr.tblHeader","wml.trPr.trHeight","wml.tblCellMar.defaults","wml.tbl.nested","wml.tblAdv.viewer"]
tests: ["corpus/docx/t25-advanced-tables.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word advanced table rules

**What a viewer does with it:** repeat leading header rows on page splits, keep intact rows together, apply `exact` vs `atLeast` row height rules, resolve cell borders over table grid strokes, and measure nested tables inside parent cells.

## Conditional look and border precedence

`w:tblLook` toggles conditional row and column style bands (`firstRow`, `lastRow`, `firstColumn`, `lastColumn`, `noHBand`, `noVBand`). Concrete cell edges in `w:tcBorders` always beat inherited band strokes and table-level `w:tblBorders` (`top`, `bottom`, `left`, `right`, `insideH`, `insideV`); a direct `w:val="nil"` cancels an inherited stroke cleanly.

Cell padding flows similarly: cell-level `w:tcMar` edges override table-wide `w:tblCellMar` defaults measured in twips.

## Pagination, row heights, and nesting

- `w:tblHeader` repeats a contiguous prefix starting at the top row whenever a table crosses a page break; non-leading marked rows are ignored (Word confirmation queued).
- `w:cantSplit` prevents page breaks inside a single row box.
- `w:trHeight` computes row height from `w:hRule`: `exact` locks height at `w:val`, `atLeast` picks `max(val, content)`, and `auto` fits content freely.
- Nested `w:tbl` elements sit directly inside parent `w:tc` cells followed by a closing sibling `w:p`.

## Viewer checklist

- Paint `w:tcBorders` ahead of `w:tblBorders` and conditional table style bands.
- Repeat only the leading contiguous prefix of `w:tblHeader` rows across pages.
- Branch row box height on `w:hRule` (`exact`, `atLeast`, `auto`).
