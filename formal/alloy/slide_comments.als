module slide_comments

/** Slide comments in commentsN.xml must reference a defined author id in commentAuthors.xml. */

sig CommentAuthor {
  authorId: one Int
}

one sig AuthorRegistry {
  authors: set CommentAuthor
}

sig SlideComment {
  refAuthorId: one Int
}

fact NonNegativeUniqueAuthorIds {
  all a: AuthorRegistry.authors | a.authorId >= 0
  all disj x, y: AuthorRegistry.authors | x.authorId != y.authorId
}

pred ValidSlideComments {
  all c: SlideComment | c.refAuthorId in AuthorRegistry.authors.authorId
}

assert EverySlideCommentHasAuthor {
  ValidSlideComments implies (all c: SlideComment | c.refAuthorId in AuthorRegistry.authors.authorId)
}

pred hasValidSlideComment {
  ValidSlideComments and (some SlideComment) and (some AuthorRegistry.authors)
}

run hasValidSlideComment for 3
check EverySlideCommentHasAuthor for 4

/** Corpus fixture: slide comment references a non-negative authorId absent from commentAuthors. */
pred corpus_badSlideCommentAuthor {
  (some AuthorRegistry.authors) and
  (some c: SlideComment | c.refAuthorId >= 0 and c.refAuthorId not in AuthorRegistry.authors.authorId)
}

run corpus_badSlideCommentAuthor for 3
