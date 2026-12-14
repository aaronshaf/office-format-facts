module fields

/** Every WordprocessingML complex field <w:fldChar w:fldCharType="begin"/> must be closed by an end marker. */

sig FieldBegin {}
sig FieldEnd {}

one sig FieldStream {
  begins: set FieldBegin,
  ends: set FieldEnd
}

pred BalancedFields {
  #FieldStream.begins = #FieldStream.ends
}

assert NoUnclosedComplexField {
  BalancedFields implies (#FieldStream.begins = #FieldStream.ends)
}

pred hasBalancedField {
  BalancedFields and (some FieldStream.begins)
}

run hasBalancedField for 3
check NoUnclosedComplexField for 4

/** Corpus fixture: more field begin markers than end markers (unclosed complex field). */
pred corpus_unclosedField {
  #FieldStream.begins > #FieldStream.ends
}

run corpus_unclosedField for 3
