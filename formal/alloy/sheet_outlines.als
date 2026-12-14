module sheet_outlines

/** Worksheet outline levels on rows must stay within 0..7. */

sig RowOutline {
  rowIdx: one Int,
  level: one Int
}

fact PositiveUniqueRows {
  all r: RowOutline | r.rowIdx >= 1
  all disj a, b: RowOutline | a.rowIdx != b.rowIdx
}

pred ValidOutlines {
  all r: RowOutline | r.level >= 0 and r.level <= 7
}

assert OutlineDepthBounded {
  ValidOutlines implies (all r: RowOutline | r.level >= 0 and r.level <= 7)
}

pred hasValidOutlines {
  ValidOutlines and (some r: RowOutline | r.level >= 1 and r.level <= 7)
}

run hasValidOutlines for 3 but 5 Int
check OutlineDepthBounded for 4 but 5 Int

/** Corpus fixture: row/@outlineLevel exceeds the SpreadsheetML maximum of 7. */
pred corpus_invalidOutlineLevel {
  some r: RowOutline | r.level >= 8
}

run corpus_invalidOutlineLevel for 3 but 5 Int
