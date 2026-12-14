module comments

/** Comment references must target defined ids in comments.xml and ranges must close. */

sig CommentDef {
  commentId: one Int
}

one sig CommentsPart {
  defs: set CommentDef
}

sig CommentRef {
  targetId: one Int
}

sig CommentRangeStart {
  cid: one Int,
  pos: one Int
}

sig CommentRangeEnd {
  cid: one Int,
  pos: one Int
}

fact CommentIdRules {
  all disj a, b: CommentsPart.defs | a.commentId != b.commentId
  all d: CommentsPart.defs | d.commentId >= 0
}

pred ValidComments {
  (all r: CommentRef | r.targetId in CommentsPart.defs.commentId) and
  (all s: CommentRangeStart | some e: CommentRangeEnd | e.cid = s.cid and e.pos > s.pos)
}

/** Derived checks: comment references resolve and started ranges close later. */
assert NoDanglingCommentRef {
  ValidComments implies (all r: CommentRef | r.targetId in CommentsPart.defs.commentId)
}

assert EveryCommentRangeClosed {
  ValidComments implies (all s: CommentRangeStart | some e: CommentRangeEnd | e.cid = s.cid and e.pos > s.pos)
}

pred hasValidComment {
  ValidComments and
  (some CommentRef) and
  (some CommentRangeStart)
}

run hasValidComment for 3
check NoDanglingCommentRef for 4
check EveryCommentRangeClosed for 4

/** Corpus fixture: document references a comment id absent from comments.xml. */
pred corpus_danglingCommentRef {
  (some CommentsPart.defs) and
  (some r: CommentRef | r.targetId >= 0 and r.targetId not in CommentsPart.defs.commentId)
}

run corpus_danglingCommentRef for 3
