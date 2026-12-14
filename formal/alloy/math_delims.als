module math_delims

/** Every OMML <m:f> fraction must contain both a numerator (<m:num>) and a denominator (<m:den>). */

sig OmmlFrac {
  hasNum: one Int,
  hasDen: one Int
}

fact BinaryPresence {
  all f: OmmlFrac | (f.hasNum = 0 or f.hasNum = 1) and (f.hasDen = 0 or f.hasDen = 1)
}

pred ValidFractions {
  all f: OmmlFrac | f.hasNum = 1 and f.hasDen = 1
}

assert EveryFractionHasNumAndDen {
  ValidFractions implies (all f: OmmlFrac | f.hasNum = 1 and f.hasDen = 1)
}

pred hasValidFraction {
  ValidFractions and (some OmmlFrac)
}

run hasValidFraction for 3
check EveryFractionHasNumAndDen for 4

/** Corpus fixture: an OMML <m:f> fraction is missing its required <m:den> denominator. */
pred corpus_emptyOmmlFrac {
  some f: OmmlFrac | f.hasNum = 1 and f.hasDen = 0
}

run corpus_emptyOmmlFrac for 3
