module bookmarks

/** Bookmark markers should pair start/end with matching names. CC0 */

sig Marker {
  kind: one Kind,
  name: one String,
  pos: one Int
}

abstract sig Kind {}
one sig Start extends Kind {}
one sig End extends Kind {}

pred paired[n: String] {
  one m: Marker | m.name = n and m.kind = Start &&
  one m2: Marker | m2.name = n and m2.kind = End &&
  m2.pos > m.pos
}

assert MarkersPaired {
  all n: Marker.name | paired[n]
}

pred hasPair { some n: Marker.name | paired[n] }
run hasPair for 4 Marker
check MarkersPaired for 6 Marker