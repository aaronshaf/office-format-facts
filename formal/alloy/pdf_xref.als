module pdf_xref

/** Indirect object references must resolve to object numbers present in the PDF xref table. */

sig XrefEntry {
  objNum: one Int
}

one sig XrefTable {
  entries: set XrefEntry
}

sig IndirectRef {
  targetObj: one Int
}

fact PositiveUniqueXrefEntries {
  all e: XrefTable.entries | e.objNum >= 1
  all disj a, b: XrefTable.entries | a.objNum != b.objNum
}

pred ValidPdfXref {
  all r: IndirectRef | r.targetObj in XrefTable.entries.objNum
}

assert NoDanglingIndirectRef {
  ValidPdfXref implies (all r: IndirectRef | r.targetObj in XrefTable.entries.objNum)
}

pred hasValidPdfXref {
  ValidPdfXref and (some IndirectRef) and (some XrefTable.entries)
}

run hasValidPdfXref for 3
check NoDanglingIndirectRef for 4

/** Corpus fixture: indirect object reference points to an object number absent from the xref table. */
pred corpus_pdfBadXref {
  (some XrefTable.entries) and
  (some r: IndirectRef | r.targetObj >= 1 and r.targetObj not in XrefTable.entries.objNum)
}

run corpus_pdfBadXref for 3
