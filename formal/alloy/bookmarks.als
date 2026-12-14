module bookmarks

/** Bookmark markers should pair start/end with matching names. CC0 */

sig Marker {
  kind: one Kind,
  name: one Name,
  pos: one Int
}

abstract sig Name {}
one sig N1 extends Name {}
one sig N2 extends Name {}

abstract sig Kind {}
one sig Start extends Kind {}
one sig End extends Kind {}

pred paired[n: Name] {
  one m: Marker | m.name = n and m.kind = Start &&
  one m2: Marker | m2.name = n and m2.kind = End &&
  m2.pos > m.pos
}

pred WellFormed {
  all n: Name | (some m: Marker | m.name = n) implies paired[n]
}

assert MarkersPaired {
  WellFormed implies (all n: Name | (some m: Marker | m.name = n) implies paired[n])
}

pred hasPair { WellFormed and some n: Name | paired[n] }
run hasPair for 4 Marker
check MarkersPaired for 6 Marker

/** Corpus fixture: bookmark start without a matching end name. */
pred corpus_lonelyStart {
  not WellFormed and some m: Marker | m.kind = Start and no m2: Marker | m2.kind = End and m2.name = m.name
}
run corpus_lonelyStart for 2 Marker