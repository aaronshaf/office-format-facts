module sdt_controls

/** Each w:sdtPr/w:id must be a positive unique integer across the document. */

sig SdtControl {
  sdtId: one Int
}

fact PositiveSdtIds {
  all c: SdtControl | c.sdtId > 0
}

pred ValidSdtDoc {
  all disj a, b: SdtControl | a.sdtId != b.sdtId
}

assert NoDuplicateSdtIds {
  ValidSdtDoc implies (all disj a, b: SdtControl | a.sdtId != b.sdtId)
}

pred hasValidSdt {
  ValidSdtDoc and #SdtControl >= 2
}

run hasValidSdt for 3
check NoDuplicateSdtIds for 4

/** Corpus fixture: two w:sdt controls share identical positive w:id values. */
pred corpus_duplicateSdtId {
  some disj a, b: SdtControl | a.sdtId = b.sdtId
}

run corpus_duplicateSdtId for 3
