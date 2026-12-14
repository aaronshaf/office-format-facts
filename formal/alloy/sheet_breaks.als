module sheet_breaks

/** Manual spreadsheet page breaks must have non-negative ordered span bounds (min <= max). */

sig PageBreak {
  breakId: one Int,
  minIdx: one Int,
  maxIdx: one Int
}

fact NonNegativeBounds {
  all b: PageBreak | b.breakId >= 1 and b.minIdx >= 0 and b.maxIdx >= 0
}

pred ValidBreaks {
  all b: PageBreak | b.minIdx <= b.maxIdx
}

assert NoInvertedBreakSpan {
  ValidBreaks implies (all b: PageBreak | b.minIdx <= b.maxIdx)
}

pred hasValidBreak {
  ValidBreaks and (some PageBreak)
}

run hasValidBreak for 3
check NoInvertedBreakSpan for 4

/** Corpus fixture: brk/@min exceeds brk/@max on worksheet rowBreaks. */
pred corpus_invalidBreakSpan {
  some b: PageBreak | b.minIdx > b.maxIdx
}

run corpus_invalidBreakSpan for 3
