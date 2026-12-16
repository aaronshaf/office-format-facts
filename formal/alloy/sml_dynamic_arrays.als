module sml_dynamic_arrays

/** Every SpreadsheetML cell that carries a `cm` (cell metadata) attribute must reference a cell-metadata entry that exists in the workbook's metadata part. Dynamic-array formulas are marked through this indirection. */

sig CellMeta {}

sig Cell {
  cm: lone CellMeta
}

sig Workbook {
  metas: set CellMeta,
  cells: set Cell
}

pred WellFormed {
  all w: Workbook, c: w.cells | some c.cm implies c.cm in w.metas
}

pred hasValidDynamicArray {
  WellFormed and (some w: Workbook, c: w.cells | some c.cm)
}

run hasValidDynamicArray for 3

assert EveryCellMetaRefExists {
  WellFormed implies (all w: Workbook, c: w.cells | some c.cm implies c.cm in w.metas)
}

check EveryCellMetaRefExists for 4

/** Corpus fixture: a cell's `cm` index references a CellMeta absent from the workbook's metadata list. */
pred corpus_badCellMetadata {
  some w: Workbook, c: w.cells | some c.cm and c.cm not in w.metas
}

run corpus_badCellMetadata for 3
