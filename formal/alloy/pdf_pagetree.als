module pdf_pagetree

/** PDF page tree /Pages nodes must form an acyclic hierarchy through /Kids references. */

sig PagesNode {
  kids: set PagesNode
}

one sig PageTreeRoot {
  root: one PagesNode
}

pred ValidPageTree {
  no n: PagesNode | n in n.^kids
}

assert NoCyclicPages {
  ValidPageTree implies (no n: PagesNode | n in n.^kids)
}

pred hasValidPageTree {
  ValidPageTree and (#PagesNode >= 2) and (some PageTreeRoot.root.kids)
}

run hasValidPageTree for 3
check NoCyclicPages for 4

/** Corpus fixture: a /Pages node reaches itself through /Kids creating a cycle. */
pred corpus_pdfCyclicPages {
  some n: PagesNode | n in n.^kids
}

run corpus_pdfCyclicPages for 3
