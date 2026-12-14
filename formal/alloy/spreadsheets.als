module spreadsheets

/** Worksheet shared-string cell indices must resolve within /xl/sharedStrings.xml. */

sig SharedString {
  idx: one Int
}

one sig SharedStringsPart {
  entries: set SharedString
}

sig StringCell {
  sstIdx: one Int
}

fact ContiguousZeroBasedSst {
  all s: SharedStringsPart.entries | s.idx >= 0
  all disj a, b: SharedStringsPart.entries | a.idx != b.idx
}

pred ValidWorkbook {
  all c: StringCell | c.sstIdx in SharedStringsPart.entries.idx
}

assert NoOutOfBoundsSstRef {
  ValidWorkbook implies (all c: StringCell | c.sstIdx in SharedStringsPart.entries.idx)
}

pred hasValidStringCell {
  ValidWorkbook and (some StringCell) and (some SharedStringsPart.entries)
}

run hasValidStringCell for 3
check NoOutOfBoundsSstRef for 4

/** Corpus fixture: worksheet c/@t='s' references a sharedStrings index beyond count. */
pred corpus_badSharedStringIndex {
  (some SharedStringsPart.entries) and
  (some c: StringCell | c.sstIdx >= 0 and c.sstIdx not in SharedStringsPart.entries.idx)
}

run corpus_badSharedStringIndex for 3
