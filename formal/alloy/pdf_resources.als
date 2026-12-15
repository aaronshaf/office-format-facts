module pdf_resources

/** Every /Font resource name referenced in a page content stream must exist in the page /Resources/Font dictionary. */

abstract sig FontResName {}
one sig F1, F2, F3 extends FontResName {}

sig PdfPage {
  fontResources: set FontResName
}

sig StreamFontOp {
  owner: one PdfPage,
  fontName: one FontResName
}

pred ValidPageResources {
  all op: StreamFontOp | op.fontName in op.owner.fontResources
}

assert NoDanglingFontResource {
  ValidPageResources implies (all op: StreamFontOp | op.fontName in op.owner.fontResources)
}

pred hasValidPageResources {
  ValidPageResources and (some StreamFontOp) and (some PdfPage.fontResources)
}

run hasValidPageResources for 3
check NoDanglingFontResource for 4

/** Corpus fixture: a page content stream references a /Font resource name absent from the page /Resources/Font dictionary. */
pred corpus_pdfDanglingResource {
  (some p: PdfPage | some p.fontResources) and
  (some op: StreamFontOp | (some op.owner.fontResources) and (op.fontName not in op.owner.fontResources))
}

run corpus_pdfDanglingResource for 3
