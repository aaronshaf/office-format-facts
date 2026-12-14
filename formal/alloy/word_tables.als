module word_tables

/** WordprocessingML <w:tr> row cell gridSpan totals must match <w:tblGrid> column count. */

sig WmlGridCol {}

sig WmlCell {
  gridSpan: one Int
}

sig WmlRow {
  cells: set WmlCell
}

one sig WmlTable {
  gridCols: set WmlGridCol,
  rows: set WmlRow
}

fact PositiveCellSpans {
  all c: WmlCell | c.gridSpan >= 1 and c.gridSpan <= 3
}

pred ValidWmlTable {
  (#WmlTable.gridCols >= 1) and
  (all r: WmlTable.rows | (sum c: r.cells | c.gridSpan) = #WmlTable.gridCols)
}

assert RowGridSpansMatchTblGrid {
  ValidWmlTable implies (
    all r: WmlTable.rows | (sum c: r.cells | c.gridSpan) = #WmlTable.gridCols
  )
}

pred hasValidWmlTable {
  ValidWmlTable and (some WmlTable.rows) and (#WmlTable.gridCols >= 2)
}

run hasValidWmlTable for 4
check RowGridSpansMatchTblGrid for 4

/** Corpus fixture: a Word table row's gridSpan total exceeds the tblGrid column count. */
pred corpus_tableGridOverflow {
  (#WmlTable.gridCols >= 1) and
  (some r: WmlTable.rows |
    (some r.cells) and (sum c: r.cells | c.gridSpan) > #WmlTable.gridCols)
}

run corpus_tableGridOverflow for 4
