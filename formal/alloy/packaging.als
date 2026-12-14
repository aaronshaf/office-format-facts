module packaging

/** Package relationship identifiers must be unique within a rels part. CC0 */

abstract sig RelTarget {}
one sig WordMain extends RelTarget {}
one sig OtherPart extends RelTarget {}

sig Relationship {
  relId: one Int,
  target: one RelTarget
}

pred ValidRels {
  all disj a, b: Relationship | a.relId != b.relId
}

assert UniqueRelIds {
  ValidRels implies (all disj a, b: Relationship | a.relId = b.relId implies a = b)
}

pred docxMainTarget {
  ValidRels and some r: Relationship | r.target = WordMain
}

run docxMainTarget for 3 Relationship
check UniqueRelIds for 8 Relationship

/** Corpus fixture: duplicate relationship ids (violates UniqueRelIds). */
pred corpus_duplicateRelIds {
  not ValidRels and some disj a, b: Relationship | a.relId = b.relId
}
run corpus_duplicateRelIds for 3 Relationship