module sheet_tables

/** SpreadsheetML structured table <tableColumns>/<tableColumn> ids must be positive and unique. */

sig TableCol {
  colId: one Int
}

one sig SheetTable {
  cols: set TableCol
}

fact PositiveTableColIds {
  all c: SheetTable.cols | c.colId >= 1 and c.colId <= 4
}

pred ValidTableCols {
  (#SheetTable.cols >= 1) and
  (all disj a, b: SheetTable.cols | a.colId != b.colId)
}

assert UniqueTableColumnIds {
  ValidTableCols implies (all disj a, b: SheetTable.cols | a.colId != b.colId)
}

pred hasValidSheetTable {
  ValidTableCols and (#SheetTable.cols >= 2)
}

run hasValidSheetTable for 4
check UniqueTableColumnIds for 4

/** Corpus fixture: two tableColumn definitions share the same @id. */
pred corpus_dupTableColumnId {
  some disj a, b: SheetTable.cols | a.colId = b.colId
}

run corpus_dupTableColumnId for 4
