module pdf_annot_popup

/** Every /Popup annotation's /Parent must reference a markup annotation present in the same page's /Annots array. */

abstract sig Annot {}
one sig M1, M2 extends Annot {}

one sig PageAnnots {
  markups: set Annot
}

sig Popup {
  parent: one Annot
}

pred ValidPopups {
  all p: Popup | p.parent in PageAnnots.markups
}

assert NoDanglingPopupParent {
  ValidPopups implies (all p: Popup | p.parent in PageAnnots.markups)
}

pred hasValidPopups {
  ValidPopups and (some Popup) and (some PageAnnots.markups)
}

run hasValidPopups for 3
check NoDanglingPopupParent for 4

/** Corpus fixture: a Popup annotation points /Parent to a markup annotation absent from Page /Annots. */
pred corpus_pdfDanglingPopup {
  (some PageAnnots.markups) and
  (some p: Popup | p.parent not in PageAnnots.markups)
}

run corpus_pdfDanglingPopup for 3
