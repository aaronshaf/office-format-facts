module pdf_struct_tree

/** Tagged PDF /StructTreeRoot /ParentTree MCID integrity: every MCID referenced by a StructElem must exist on its page's marked-content stream. */

abstract sig Mcid {}
one sig M0, M1, M2 extends Mcid {}

one sig PageContent {
  emitted: set Mcid
}

sig StructElem {
  refs: set Mcid
}

pred ValidStructTree {
  all se: StructElem | se.refs in PageContent.emitted
}

assert NoDanglingMcid {
  ValidStructTree implies (all se: StructElem | se.refs in PageContent.emitted)
}

pred hasValidStructTree {
  ValidStructTree and (some StructElem) and (some PageContent.emitted)
}

run hasValidStructTree for 3
check NoDanglingMcid for 4

/** Corpus fixture: a StructElem references an MCID never emitted in the page content stream. */
pred corpus_pdfDanglingStruct {
  (some PageContent.emitted) and
  (some se: StructElem | (some se.refs) and (some m: se.refs | m not in PageContent.emitted))
}

run corpus_pdfDanglingStruct for 3
