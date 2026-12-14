module numbering

/** Every w:num/@w:abstractNumId in word/numbering.xml must reference a declared w:abstractNum. */

sig AbstractNum {
  absId: one Int
}

one sig NumberingPart {
  abstracts: set AbstractNum
}

sig NumInstance {
  numId: one Int,
  refAbsId: one Int
}

fact UniqueNonNegIds {
  all a: NumberingPart.abstracts | a.absId >= 0
  all disj x, y: NumberingPart.abstracts | x.absId != y.absId
  all n: NumInstance | n.numId >= 1
  all disj x, y: NumInstance | x.numId != y.numId
}

pred ValidNumbering {
  all n: NumInstance | n.refAbsId in NumberingPart.abstracts.absId
}

assert NoDanglingAbstractNum {
  ValidNumbering implies (all n: NumInstance | n.refAbsId in NumberingPart.abstracts.absId)
}

pred hasValidNumbering {
  ValidNumbering and (some NumInstance) and (some NumberingPart.abstracts)
}

run hasValidNumbering for 3
check NoDanglingAbstractNum for 4

/** Corpus fixture: w:num references an abstractNumId absent from word/numbering.xml. */
pred corpus_danglingAbstractNum {
  (some NumberingPart.abstracts) and
  (some n: NumInstance | n.refAbsId >= 0 and n.refAbsId not in NumberingPart.abstracts.absId)
}

run corpus_danglingAbstractNum for 3
