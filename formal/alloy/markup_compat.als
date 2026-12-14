module markup_compat

/** mc:AlternateContent requires >=1 Choice and at most 1 Fallback branch. */

sig AlternateContent {
  choices: set Choice,
  fallbacks: set Fallback
}

sig Choice {
  orderId: one Int
}

sig Fallback {}

fact DistinctChoiceOrder {
  all a: AlternateContent, disj c1, c2: a.choices | c1.orderId != c2.orderId
  all c: Choice | one a: AlternateContent | c in a.choices
  all f: Fallback | one a: AlternateContent | f in a.fallbacks
}

pred ValidMce {
  all a: AlternateContent | (some a.choices) and (lone a.fallbacks)
}

assert AtMostOneFallback {
  ValidMce implies (all a: AlternateContent | #a.fallbacks <= 1)
}

assert AtLeastOneChoice {
  ValidMce implies (all a: AlternateContent | #a.choices >= 1)
}

pred hasValidMce {
  ValidMce and (some AlternateContent) and (some Fallback)
}

run hasValidMce for 4
check AtMostOneFallback for 4
check AtLeastOneChoice for 4

/** Corpus fixture: mc:AlternateContent with two duplicate mc:Fallback children. */
pred corpus_dupFallback {
  some a: AlternateContent | (some a.choices) and (#a.fallbacks >= 2)
}

run corpus_dupFallback for 4
