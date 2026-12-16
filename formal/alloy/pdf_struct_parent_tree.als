module pdf_struct_parent_tree

/**
 * PDF /StructTreeRoot /ParentTree mapping /StructParents integer keys to /StructElem nodes
 * on pages (ISO 32000-1 §14.7.4.4 / ISO 32000-2 §14.7.5.4):
 *
 *  - Each tagged Page carries a non-negative integer /StructParents key.
 *  - No two distinct Pages share the same /StructParents key.
 *  - The /ParentTree number tree maps each integer key to a set of /StructElem nodes;
 *    every referenced /StructElem must exist in /StructTreeRoot (no dangling parent-tree refs),
 *    and every Page's /StructParents key must resolve in /ParentTree.
 *
 * Facts: facts/pdf-tagged-structure.json (pdf.tagged.mcidAndParentTree, pdf.tagged.structTreeRootAndElem)
 */

sig StructElem {}

one sig StructTreeRoot {
  elems: set StructElem
}

sig Page {
  structParents: one Int
}

sig ParentTreeEntry {
  key: one Int,
  targets: some StructElem
}

one sig ParentTree {
  entries: set ParentTreeEntry
}

fact NonNegativeKeys {
  all p: Page | p.structParents >= 0
  all e: ParentTree.entries | e.key >= 0
  all disj e1, e2: ParentTree.entries | e1.key != e2.key
}

pred UniquePageStructParents {
  all disj p1, p2: Page | p1.structParents != p2.structParents
}

pred NoDanglingParentTreeRefs {
  all e: ParentTree.entries | e.targets in StructTreeRoot.elems
}

pred AllPagesMappedInParentTree {
  all p: Page | p.structParents in ParentTree.entries.key
}

pred ValidParentTree {
  UniquePageStructParents
  NoDanglingParentTreeRefs
  AllPagesMappedInParentTree
}

/* ---- Assertions (UNSAT expected) ---- */

assert ParentTreeTargetsExist {
  ValidParentTree implies (all e: ParentTree.entries | e.targets in StructTreeRoot.elems)
}
check ParentTreeTargetsExist for 5

assert PageKeysUnique {
  ValidParentTree implies (all disj p1, p2: Page | p1.structParents != p2.structParents)
}
check PageKeysUnique for 5

assert PageKeysMapped {
  ValidParentTree implies (all p: Page | p.structParents in ParentTree.entries.key)
}
check PageKeysMapped for 5

/* ---- Satisfiable scenarios (SAT expected) ---- */

/** Two tagged pages with distinct /StructParents keys mapped to /StructElem nodes in /StructTreeRoot. */
pred hasValidParentTree {
  ValidParentTree
  #Page >= 2
  some StructTreeRoot.elems
}
run hasValidParentTree for 4

/* ---- Negative corpus (SAT expected) ---- */

/** Corpus fixture: /ParentTree maps a page's /StructParents key to a /StructElem absent from /StructTreeRoot. */
pred corpus_pdfDanglingParentTree {
  UniquePageStructParents
  AllPagesMappedInParentTree
  some Page
  some StructTreeRoot.elems
  some e: ParentTree.entries | some se: e.targets | se not in StructTreeRoot.elems
  not NoDanglingParentTreeRefs
  not ValidParentTree
}
run corpus_pdfDanglingParentTree for 4
