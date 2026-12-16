module pdf_signature_byterange

open util/boolean

/** PAdES / ISO 32000 signature validity over incremental PDF revisions.
    A signature's /ByteRange digest covers one revision (coversRev). Any revision strictly after
    it is a post-signature incremental update that can mutate page content, form fields, or
    annotations. A certification signature's /DocMDP /P level bounds which mutations remain
    permitted. A viewer that trusts the digest alone (no trailing bytes) is the shadow-attack
    case; a correct viewer also applies the DocMDP rule.
    Facts: facts/pdf-pades-crypto-3d-richmedia.json
      (pdf.pades3d.byteRangeFullRevisionCoverage, pdf.pades3d.incrementalShadowAttackVectors,
       pdf.pades3d.docMdpPermissionLevels). */

/** Ordered revisions: `next` is a single linear chain from one root revision. */
sig PdfRevision {
  next: lone PdfRevision,
  mutatesPageContent: one Bool,
  mutatesFormField: one Bool,
  mutatesAnnot: one Bool
}

fact RevisionChain {
  no r: PdfRevision | r in r.^next
  all r: PdfRevision | lone next.r
  some r: PdfRevision | all s: PdfRevision | s in r.*next
}

abstract sig DocMdpLevel {}
one sig P1, P2, P3 extends DocMdpLevel {}

sig Signature {
  coversRev: one PdfRevision,
  hasTrailingUncoveredBytes: one Bool,
  docMdpLevel: lone DocMdpLevel
}

/** Revisions appended after the signed revision. */
fun postSigRevs[s: Signature]: set PdfRevision {
  s.coversRev.^next
}

pred hasPostSigMutation[s: Signature] {
  some r: postSigRevs[s] |
    r.mutatesPageContent = True or r.mutatesFormField = True or r.mutatesAnnot = True
}

/** DocMDP permission per /P level (ISO 32000-1 §12.8.2.2.2). Signatures without a DocMDP
    level (no certification) impose no mutation restriction here. */
pred mutationsPermitted[s: Signature] {
  all r: postSigRevs[s] | {
    (s.docMdpLevel = P1) implies
      (r.mutatesPageContent = False and r.mutatesFormField = False and r.mutatesAnnot = False)
    (s.docMdpLevel = P2) implies
      (r.mutatesPageContent = False and r.mutatesAnnot = False)
    (s.docMdpLevel = P3) implies
      (r.mutatesPageContent = False)
  }
}

/** A correct viewer's trust verdict: the ByteRange covers the whole revision and every
    post-signature mutation is permitted by DocMDP. */
pred trusted[s: Signature] {
  s.hasTrailingUncoveredBytes = False
  mutationsPermitted[s]
}

/** Trust verdict a digest-only viewer would show: the ByteRange digest matches. */
pred digestOnlyTrusted[s: Signature] {
  s.hasTrailingUncoveredBytes = False
}

assert NoTrailingUncoveredBytes {
  all s: Signature | s.hasTrailingUncoveredBytes = True implies not trusted[s]
}
check NoTrailingUncoveredBytes for 5

assert DocMdp1BlocksAllMutations {
  all s: Signature |
    (s.docMdpLevel = P1 and trusted[s]) implies not hasPostSigMutation[s]
}
check DocMdp1BlocksAllMutations for 5

/** A DocMDP level 2 certification accepts a form fill-in as a trusted post-signature update. */
pred validSignedFormFillUnderDocMdp2 {
  some s: Signature |
    s.docMdpLevel = P2 and trusted[s] and
    (some r: postSigRevs[s] | r.mutatesFormField = True)
}
run validSignedFormFillUnderDocMdp2 for 5

/** Negative corpus: a signature whose ByteRange leaves uncovered bytes in the signed revision. */
pred corpus_pdfTrailingBytesOutsideByteRange {
  some s: Signature | s.hasTrailingUncoveredBytes = True
}
run corpus_pdfTrailingBytesOutsideByteRange for 5

/** Negative corpus: DocMDP level 1 certification, digest intact, yet a post-signature revision
    mutates page content. A digest-only viewer shows this as valid (the shadow attack). */
pred corpus_pdfShadowAttackUnderDocMdp1 {
  some s: Signature |
    s.docMdpLevel = P1 and digestOnlyTrusted[s] and
    (some r: postSigRevs[s] | r.mutatesPageContent = True) and
    not mutationsPermitted[s]
}
run corpus_pdfShadowAttackUnderDocMdp1 for 5
