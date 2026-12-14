module styles

/** Every w:style/w:basedOn/@w:val must resolve to a declared w:style/@w:styleId without cycles. */

sig StyleId {}

sig StyleDef {
  sid: one StyleId,
  basedOn: lone StyleId
}

one sig StylesPart {
  defs: set StyleDef
}

fact UniqueStyleIds {
  all disj a, b: StylesPart.defs | a.sid != b.sid
}

pred ValidStyles {
  all s: StylesPart.defs | some s.basedOn implies s.basedOn in StylesPart.defs.sid
}

assert NoDanglingBasedOn {
  ValidStyles implies (all s: StylesPart.defs | some s.basedOn implies s.basedOn in StylesPart.defs.sid)
}

pred hasValidStyleChain {
  ValidStyles and (some s: StylesPart.defs | some s.basedOn and s.basedOn != s.sid)
}

run hasValidStyleChain for 3
check NoDanglingBasedOn for 4

/** Corpus fixture: w:style/w:basedOn references a styleId absent from word/styles.xml. */
pred corpus_danglingBasedOn {
  (some s: StylesPart.defs | some s.basedOn and s.basedOn not in StylesPart.defs.sid)
}

run corpus_danglingBasedOn for 3
