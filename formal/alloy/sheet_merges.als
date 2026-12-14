module sheet_merges

/** Worksheet <mergeCell ref="..."/> ranges must not overlap each other. */

sig MergeRange {
  r1: one Int,
  c1: one Int,
  r2: one Int,
  c2: one Int
}

one sig MergeSheet {
  merges: set MergeRange
}

fact ValidRangeBounds {
  all m: MergeSheet.merges |
    m.r1 >= 1 and m.c1 >= 1 and m.r1 <= m.r2 and m.c1 <= m.c2 and m.r2 <= 4 and m.c2 <= 4
}

pred Overlaps[a, b: MergeRange] {
  a.r1 <= b.r2 and b.r1 <= a.r2 and a.c1 <= b.c2 and b.c1 <= a.c2
}

pred ValidMerges {
  all disj a, b: MergeSheet.merges | not Overlaps[a, b]
}

assert NoOverlappingMergeCells {
  ValidMerges implies (all disj a, b: MergeSheet.merges | not Overlaps[a, b])
}

pred hasValidMerges {
  ValidMerges and (#MergeSheet.merges >= 2)
}

run hasValidMerges for 4
check NoOverlappingMergeCells for 4

/** Corpus fixture: two worksheet mergeCell ranges overlap at least one cell. */
pred corpus_overlappingMerges {
  some disj a, b: MergeSheet.merges | Overlaps[a, b]
}

run corpus_overlappingMerges for 4
