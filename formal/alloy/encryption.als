module encryption

/** ZIP part names must never contain parent-traversal or backslash segments. */

abstract sig PathKind {}
one sig NormalPart, TraversalPart extends PathKind {}

sig ZipEntry {
  entryId: one Int,
  kind: one PathKind
}

fact DistinctIds {
  all disj a, b: ZipEntry | a.entryId != b.entryId
}

pred ValidArchive {
  all e: ZipEntry | e.kind = NormalPart
}

assert NoTraversalEntry {
  ValidArchive implies (no e: ZipEntry | e.kind = TraversalPart)
}

pred hasValidArchive {
  ValidArchive and (some ZipEntry)
}

run hasValidArchive for 3
check NoTraversalEntry for 4

/** Corpus fixture: DOCX package contains a parent-traversal entry path (../escape.xml). */
pred corpus_traversalPartPath {
  some e: ZipEntry | e.kind = TraversalPart and e.entryId > 0
}

run corpus_traversalPartPath for 3
