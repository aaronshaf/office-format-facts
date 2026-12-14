module theme_colors

/** Every logical slot mapped by p:clrMap must resolve to a defined color in theme a:clrScheme. */

abstract sig SchemeSlot {}
one sig Dk1, Lt1, Accent1, Hlink extends SchemeSlot {}

one sig ThemeClrScheme {
  definedSlots: set SchemeSlot
}

sig ClrMapEntry {
  targetSlot: one SchemeSlot
}

pred ValidClrMap {
  all e: ClrMapEntry | e.targetSlot in ThemeClrScheme.definedSlots
}

assert NoMissingClrMapSlot {
  ValidClrMap implies (all e: ClrMapEntry | e.targetSlot in ThemeClrScheme.definedSlots)
}

pred hasValidClrMap {
  ValidClrMap and (some ClrMapEntry) and (#ThemeClrScheme.definedSlots >= 2)
}

run hasValidClrMap for 3
check NoMissingClrMapSlot for 4

/** Corpus fixture: p:clrMap references a scheme color slot omitted from a:clrScheme. */
pred corpus_missingClrMapSlot {
  (some ThemeClrScheme.definedSlots) and
  (some e: ClrMapEntry | e.targetSlot not in ThemeClrScheme.definedSlots)
}

run corpus_missingClrMapSlot for 3
