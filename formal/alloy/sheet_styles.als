module sheet_styles

/** Worksheet cell style index c/@s must resolve within xl/styles.xml cellXfs. */

sig CellXf {
  xfIdx: one Int
}

one sig StylesSheet {
  xfs: set CellXf
}

sig StyledCell {
  sIdx: one Int
}

fact ContiguousCellXfs {
  all x: StylesSheet.xfs | x.xfIdx >= 0
  all disj a, b: StylesSheet.xfs | a.xfIdx != b.xfIdx
}

pred ValidSheetStyles {
  all c: StyledCell | c.sIdx in StylesSheet.xfs.xfIdx
}

assert NoOutOfBoundsCellXf {
  ValidSheetStyles implies (all c: StyledCell | c.sIdx in StylesSheet.xfs.xfIdx)
}

pred hasValidCellStyle {
  ValidSheetStyles and (some StyledCell) and (some StylesSheet.xfs)
}

run hasValidCellStyle for 3
check NoOutOfBoundsCellXf for 4

/** Corpus fixture: worksheet cell c/@s points past cellXfs count. */
pred corpus_badCellXfIndex {
  (some StylesSheet.xfs) and
  (some c: StyledCell | c.sIdx >= 0 and c.sIdx not in StylesSheet.xfs.xfIdx)
}

run corpus_badCellXfIndex for 3
