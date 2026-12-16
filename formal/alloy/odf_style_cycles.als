module odf_style_cycles

/**
 * ODF style:style inheritance via @style:parent-style-name (OASIS ODF 1.3/1.4 Part 3 §16.2, §19.480):
 *
 *  - Every style:style belongs to a style:family (e.g., paragraph, text, table-cell).
 *  - @style:parent-style-name references another style within the same style:family.
 *  - The parent inheritance relation must be acyclic: no style transitively inherits from itself.
 *
 * Facts: facts/style-resolution.json (style.odf.order, style.odf.familyScoping)
 */

abstract sig StyleFamily {}
one sig ParagraphFamily, TextFamily, TableCellFamily extends StyleFamily {}

sig Style {
  family: one StyleFamily,
  parent: lone Style
}

pred SameFamilyInheritance {
  all s: Style | some s.parent implies s.parent.family = s.family
}

pred AcyclicInheritance {
  no s: Style | s in s.^parent
}

pred ValidOdfStyles {
  SameFamilyInheritance
  AcyclicInheritance
}

/* ---- Assertions (UNSAT expected) ---- */

assert NoStyleCycles {
  ValidOdfStyles implies (no s: Style | s in s.^parent)
}
check NoStyleCycles for 5

assert ParentSharesFamily {
  ValidOdfStyles implies (all s: Style | some s.parent implies s.parent.family = s.family)
}
check ParentSharesFamily for 5

/* ---- Satisfiable scenarios (SAT expected) ---- */

/** A two-step paragraph style inheritance chain (leaf -> mid -> base) in the same family. */
pred hasValidOdfStyleChain {
  ValidOdfStyles
  some s: Style | some s.parent and some s.parent.parent and s.family = ParagraphFamily
}
run hasValidOdfStyleChain for 4

/* ---- Negative corpus (SAT expected) ---- */

/** Corpus fixture: two styles in the same family form a style:parent-style-name cycle. */
pred corpus_odfCyclicParentStyle {
  SameFamilyInheritance
  some disj s1, s2: Style | s1.parent = s2 and s2.parent = s1
  not AcyclicInheritance
  not ValidOdfStyles
}
run corpus_odfCyclicParentStyle for 4
