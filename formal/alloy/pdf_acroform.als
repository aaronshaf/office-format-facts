module pdf_acroform

/** AcroForm /Fields and Page /Annots widget integrity: every Widget annotation on a page must belong to a declared AcroForm field. */

abstract sig Widget {}
one sig W1, W2, W3 extends Widget {}

one sig AcroForm {
  fields: set Widget
}

one sig PageAnnots {
  widgets: set Widget
}

pred ValidAcroForm {
  PageAnnots.widgets in AcroForm.fields
}

assert NoOrphanWidget {
  ValidAcroForm implies (PageAnnots.widgets in AcroForm.fields)
}

pred hasValidAcroForm {
  ValidAcroForm and (some AcroForm.fields) and (some PageAnnots.widgets)
}

run hasValidAcroForm for 3
check NoOrphanWidget for 4

/** Corpus fixture: a Widget annotation appears in Page /Annots but is missing from AcroForm /Fields. */
pred corpus_pdfOrphanWidget {
  (some AcroForm.fields) and
  (some w: PageAnnots.widgets | w not in AcroForm.fields)
}

run corpus_pdfOrphanWidget for 3
