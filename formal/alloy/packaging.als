module packaging

/** Package relationship identifiers must be unique within a rels part. CC0 */

sig Relationship {
  id: one Int,
  source: one String,
  target: one String
}

assert UniqueRelIds {
  all disj a, b: Relationship | a.id = b.id implies a = b
}

pred docxMainTarget {
  some r: Relationship | r.target = "/word/document.xml"
}

run docxMainTarget for 3 Relationship
check UniqueRelIds for 8 Relationship