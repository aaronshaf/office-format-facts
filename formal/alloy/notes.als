module notes

/** Footnote references must target non-separator definitions in footnotes.xml. CC0 */

abstract sig NoteKind {}
one sig Normal extends NoteKind {}
one sig Separator extends NoteKind {}

sig FootnoteDef {
  noteId: one Int,
  kind: one NoteKind
}

one sig FootnotesPart {
  defs: set FootnoteDef
}

sig FootnoteRef {
  targetId: one Int
}

fact FootnoteIdRules {
  all disj a, b: FootnotesPart.defs | a.noteId != b.noteId
  all d: FootnotesPart.defs | d.kind = Normal implies d.noteId > 0
  all d: FootnotesPart.defs | d.kind = Separator implies d.noteId <= 0
}

pred ValidNotes {
  all r: FootnoteRef | some d: FootnotesPart.defs | d.noteId = r.targetId and d.kind = Normal
}

/** Derived checks: valid references resolve, never hit separators, and carry positive ids. */
assert NoDanglingFootnoteRef {
  ValidNotes implies (all r: FootnoteRef | r.targetId in FootnotesPart.defs.noteId)
}

assert NoRefToSeparator {
  ValidNotes implies (all r: FootnoteRef, d: FootnotesPart.defs | d.noteId = r.targetId implies d.kind != Separator)
}

assert ValidRefHasPositiveId {
  ValidNotes implies (all r: FootnoteRef | r.targetId > 0)
}

pred hasValidFootnote {
  ValidNotes and
  (some FootnoteRef) and
  (some d: FootnotesPart.defs | d.kind = Separator)
}

run hasValidFootnote for 3
check NoDanglingFootnoteRef for 4
check NoRefToSeparator for 4
check ValidRefHasPositiveId for 4

/** Corpus fixture: document references a footnote id absent from footnotes.xml. */
pred corpus_danglingFootnoteRef {
  (some d: FootnotesPart.defs | d.kind = Separator) and
  (some r: FootnoteRef | r.targetId > 0 and r.targetId not in FootnotesPart.defs.noteId)
}

run corpus_danglingFootnoteRef for 3
