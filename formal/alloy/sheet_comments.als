module sheet_comments

/** Worksheet cell comments must reference a defined zero-based author in comments1.xml. */

sig Author {
  idx: one Int
}

one sig CommentsPart {
  authors: set Author
}

sig CellComment {
  authorIdx: one Int
}

fact ZeroBasedUniqueAuthors {
  all a: CommentsPart.authors | a.idx >= 0
  all disj x, y: CommentsPart.authors | x.idx != y.idx
}

pred ValidComments {
  all c: CellComment | c.authorIdx in CommentsPart.authors.idx
}

assert NoOutOfBoundsAuthorRef {
  ValidComments implies (all c: CellComment | c.authorIdx in CommentsPart.authors.idx)
}

pred hasValidComment {
  ValidComments and (some CellComment) and (some CommentsPart.authors)
}

run hasValidComment for 3
check NoOutOfBoundsAuthorRef for 4

/** Corpus fixture: worksheet comment/@authorId points outside defined authors list. */
pred corpus_badCommentAuthorId {
  (some CommentsPart.authors) and
  (some c: CellComment | c.authorIdx >= 0 and c.authorIdx not in CommentsPart.authors.idx)
}

run corpus_badCommentAuthorId for 3
