module wml_customxml

/**
 * Custom XML data binding in Word (ECMA-376 Part 1 §17.5.2.7 w:dataBinding; Part 2 §10.3):
 *
 *  - A w:sdtPr/w:dataBinding/@w:storeItemID (braces optional, hex case-insensitive) names the
 *    GUID of a customXml part.
 *  - Each /customXml/itemPropsN.xml carries ds:datastoreItem/@ds:itemID with that GUID.
 *  - Every bound SDT must reference an existing CustomXmlItem; item GUIDs are unique.
 *
 * GuidSpelling models the raw attribute text; `norm` is its canonical GUID after brace
 * stripping and uppercasing, so two spellings of one GUID compare equal.
 *
 * Facts: facts/wml-modern-extensions-subparts.json (wml.modern.dataBindingXpathAndGuid,
 *        wml.modern.customXmlPartsAndItemProps)
 */

sig ItemId {}

sig GuidSpelling {
  norm: one ItemId
}

sig CustomXmlItem {
  itemID: one GuidSpelling
}

sig SdtBinding {
  storeItemID: lone GuidSpelling
}

/** A bound SDT's storeItemID matches some customXml item's itemID after normalisation. */
pred BindingResolves[b: SdtBinding] {
  some b.storeItemID implies
    (some i: CustomXmlItem | i.itemID.norm = b.storeItemID.norm)
}

/** Item GUIDs are unique across customXml parts. */
pred UniqueItemIds {
  all disj i, j: CustomXmlItem | i.itemID.norm != j.itemID.norm
}

pred WellFormed {
  all b: SdtBinding | BindingResolves[b]
  UniqueItemIds
}

/* ---- Assertions (UNSAT expected: no counterexample within scope) ---- */

assert EveryBoundSdtResolves {
  WellFormed implies
    (all b: SdtBinding | some b.storeItemID implies b.storeItemID.norm in CustomXmlItem.itemID.norm)
}
check EveryBoundSdtResolves for 5

assert ItemIdsUnique {
  WellFormed implies (all disj i, j: CustomXmlItem | i.itemID.norm != j.itemID.norm)
}
check ItemIdsUnique for 5

/* ---- Satisfiable scenarios (SAT expected) ---- */

/** A bound SDT whose spelling differs from the item's spelling but names the same GUID. */
pred bracedBindingCaseInsensitive {
  WellFormed
  some b: SdtBinding, i: CustomXmlItem |
    b.storeItemID != i.itemID and b.storeItemID.norm = i.itemID.norm
}
run bracedBindingCaseInsensitive for 4

/* ---- Negative corpus (violates WellFormed; SAT means the model can represent it) ---- */

/** Corpus: a bound SDT whose storeItemID names no customXml item (dangling binding). */
pred corpus_danglingBinding {
  some b: SdtBinding | some b.storeItemID and
    no i: CustomXmlItem | i.itemID.norm = b.storeItemID.norm
  not WellFormed
}
run corpus_danglingBinding for 3

/** Corpus: two customXml parts declare the same itemID. */
pred corpus_duplicateItemId {
  some disj i, j: CustomXmlItem | i.itemID.norm = j.itemID.norm
  not WellFormed
}
run corpus_duplicateItemId for 3
