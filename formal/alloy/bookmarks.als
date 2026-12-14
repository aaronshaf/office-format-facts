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

/** Bookmark positions are document offsets, never negative. */
fact NonNegativePositions { all m: Marker | m.pos >= 0 }

/** A name is paired when it has exactly one Start, exactly one End, and the Start comes first. */
pred paired[n: Name] {
  (one m: Marker | m.name = n and m.kind = Start) and
  (one m: Marker | m.name = n and m.kind = End) and
  (all s, e: Marker | (s.name = n and s.kind = Start and e.name = n and e.kind = End) implies s.pos < e.pos)
}

pred WellFormed {
  all n: Name | (some m: Marker | m.name = n) implies paired[n]
}

/** Derived properties of WellFormed (not restatements of its definition). */
assert NoDuplicateStarts {
  WellFormed implies (all disj a, b: Marker | (a.kind = Start and b.kind = Start) implies a.name != b.name)
}

assert EveryStartHasLaterEnd {
  WellFormed implies (all s: Marker | s.kind = Start implies
    (some e: Marker | e.kind = End and e.name = s.name and e.pos > s.pos))
}

assert NoOrphanEnd {
  WellFormed implies (all e: Marker | e.kind = End implies
    (some s: Marker | s.kind = Start and s.name = e.name and s.pos < e.pos))
}

pred hasPair { WellFormed and some n: Name | paired[n] }
run hasPair for 4 Marker
check NoDuplicateStarts for 6 Marker
check EveryStartHasLaterEnd for 6 Marker
check NoOrphanEnd for 6 Marker

/** Corpus fixture: bookmark start without a matching end name. */
pred corpus_lonelyStart {
  not WellFormed and some m: Marker | m.kind = Start and no m2: Marker | m2.kind = End and m2.name = m.name
}
run corpus_lonelyStart for 2 Marker