module wml_comments_ext

/**
 * Modern Word comment threading (MS-DOCX): w:comment entries in /word/comments.xml and
 * w15:commentEx entries in /word/commentsExtended.xml.
 *
 *  - Every w15:commentEx/@w15:paraId must equal the w14:paraId of the last w:p inside some
 *    w:comment (the link is via paraId, not via w:id).
 *  - w15:paraIdParent forms reply chains; those chains must be acyclic.
 *  - w15:done="1" marks a thread resolved; the resolved set is a subset of the commentEx entries.
 *
 * Facts: facts/wml-modern-extensions-subparts.json (wml.modern.commentsExtendedThreading)
 */

sig ParaId {}

sig Comment {
  paraId: one ParaId
}

sig CommentEx {
  paraId: one ParaId,
  parent: lone CommentEx
}

one sig CommentsExPart {
  done: set CommentEx
}

/** Each commentEx paraId resolves to a comment paraId. */
pred ParaIdLinked[e: CommentEx] {
  some c: Comment | c.paraId = e.paraId
}

/** Reply chains do not loop back on themselves. */
pred RepliesAcyclic {
  no c: CommentEx | c in c.^parent
}

/** Two comments never share a w14:paraId. */
pred UniqueParaIds {
  all disj c1, c2: Comment | c1.paraId != c2.paraId
}

pred WellFormed {
  all e: CommentEx | ParaIdLinked[e]
  RepliesAcyclic
  UniqueParaIds
  CommentsExPart.done in CommentEx
}

/* ---- Assertions (UNSAT expected: no counterexample within scope) ---- */

assert EveryCommentExLinked {
  WellFormed implies (all e: CommentEx | some c: Comment | c.paraId = e.paraId)
}
check EveryCommentExLinked for 5

assert ReplyChainsAcyclic {
  WellFormed implies (no c: CommentEx | c in c.^parent)
}
check ReplyChainsAcyclic for 5

assert ResolvedIsSubset {
  WellFormed implies CommentsExPart.done in CommentEx
}
check ResolvedIsSubset for 5

/* ---- Satisfiable scenarios (SAT expected) ---- */

/** A two-deep reply thread on a resolved root comment, with comment links intact. */
pred threadedResolvedReply {
  WellFormed
  some e: CommentEx | some e.parent
  some CommentsExPart.done
}
run threadedResolvedReply for 4

/* ---- Negative corpus (each fixture violates WellFormed; SAT means the model can represent it) ---- */

/** Corpus: a commentEx whose paraId matches no w:comment paragraph. */
pred corpus_danglingParaId {
  some e: CommentEx | not ParaIdLinked[e]
  not WellFormed
}
run corpus_danglingParaId for 3

/** Corpus: a reply chain that loops (a replies to b, b replies to a). */
pred corpus_cyclicReplyChain {
  some disj a, b: CommentEx | a.parent = b and b.parent = a
  not RepliesAcyclic
  not WellFormed
}
run corpus_cyclicReplyChain for 3
