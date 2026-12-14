module sections

/** Section header references: unique slots per section and present target parts. CC0 */

sig Section {}

abstract sig SlotKind {}
one sig First extends SlotKind {}
one sig Even extends SlotKind {}
one sig Default extends SlotKind {}

abstract sig HeaderPart {}
one sig Header1 extends HeaderPart {}
one sig Header2 extends HeaderPart {}

one sig Package {
  parts: set HeaderPart
}

sig HeaderRef {
  section: one Section,
  slot: one SlotKind,
  target: one HeaderPart
}

pred ValidSections {
  (all s: Section, k: SlotKind | lone r: HeaderRef | r.section = s and r.slot = k) and
  (all r: HeaderRef | r.target in Package.parts)
}

/** Derived invariant: distinct refs in the same section cannot share a slot kind. */
assert DistinctSlotsPerSection {
  ValidSections implies (all disj a, b: HeaderRef | a.section = b.section implies a.slot != b.slot)
}

/** Derived invariant: every header reference target belongs to package parts. */
assert NoDanglingHeaderRef {
  ValidSections implies HeaderRef.target in Package.parts
}

pred hasSectionHeaders {
  ValidSections and
  (some r: HeaderRef | r.slot = First) and
  (some r: HeaderRef | r.slot = Default)
}

run hasSectionHeaders for 3
check DistinctSlotsPerSection for 4
check NoDanglingHeaderRef for 4

/** Corpus fixture: valid slot assignment, but a headerReference targets a part missing from the package. */
pred corpus_missingHeaderTarget {
  (all s: Section, k: SlotKind | lone r: HeaderRef | r.section = s and r.slot = k) and
  (some r: HeaderRef | r.target not in Package.parts)
}

run corpus_missingHeaderTarget for 3
