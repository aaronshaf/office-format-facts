module packaging

/** Package relationship identifiers must be unique within a rels part. CC0 */

sig Relationship {
  id: one ID,
  source: one String,
  target: one String
}

abstract sig ID {}
one sig RId1 extends ID {}
one sig RId2 extends ID {}
one sig RId3 extends ID {}

fun idText: ID -> one String {
  RId1 -> "rId1" +
  RId2 -> "rId2" +
  RId3 -> "rId3"
}

assert UniqueRelIds {
  all disj a, b: Relationship | a.id = b.id implies a = b
}

pred docxMainTarget {
  some r: Relationship | r.target = "/word/document.xml"
}

run docxMainTarget for 3 Relationship
check UniqueRelIds for 8 Relationship

/** Corpus fixture: duplicate relationship ids (violates UniqueRelIds). */
pred corpus_duplicateRelIds {
  some disj a, b: Relationship | a.id = b.id
}
run corpus_duplicateRelIds for 3 Relationship