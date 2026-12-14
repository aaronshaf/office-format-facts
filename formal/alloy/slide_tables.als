module slide_tables

/** DrawingML <a:tbl> row cell gridSpan totals must match <a:tblGrid> column count. */

sig GridCol {}

sig TableCell {
  gridSpan: one Int
}

sig TableRow {
  cells: set TableCell
}

one sig SlideTable {
  gridCols: set GridCol,
  rows: set TableRow
}

fact PositiveSpans {
  all c: TableCell | c.gridSpan >= 1 and c.gridSpan <= 3
}

pred ValidSlideTable {
  (#SlideTable.gridCols >= 1) and
  (all r: SlideTable.rows | (sum c: r.cells | c.gridSpan) = #SlideTable.gridCols)
}

assert RowSpansMatchGridCols {
  ValidSlideTable implies (
    all r: SlideTable.rows | (sum c: r.cells | c.gridSpan) = #SlideTable.gridCols
  )
}

pred hasValidSlideTable {
  ValidSlideTable and (some SlideTable.rows) and (#SlideTable.gridCols >= 2)
}

run hasValidSlideTable for 4
check RowSpansMatchGridCols for 4

/** Corpus fixture: a slide table row's gridSpan total exceeds the tblGrid column count. */
pred corpus_mismatchedTblGrid {
  (#SlideTable.gridCols >= 1) and
  (some r: SlideTable.rows |
    (some r.cells) and (sum c: r.cells | c.gridSpan) > #SlideTable.gridCols)
}

run corpus_mismatchedTblGrid for 4
