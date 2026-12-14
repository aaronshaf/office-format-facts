module fonts

/** Theme font bindings require /word/theme/theme1.xml; fallback uses literal fontTable entries. */

abstract sig FontName {}
one sig Calibri, Georgia, Arial extends FontName {}

abstract sig ThemeSlot {}
one sig MajorLatin, MinorLatin extends ThemeSlot {}

sig FontDecl {
  fname: one FontName
}

one sig FontTable {
  decls: set FontDecl
}

lone sig ThemePart {
  slots: set ThemeSlot
}

sig RunFontRef {
  slot: one ThemeSlot,
  fallback: one FontName
}

fact UniqueDeclNames {
  all disj a, b: FontTable.decls | a.fname != b.fname
}

pred ValidThemeFonts {
  all r: RunFontRef | some ThemePart and r.slot in ThemePart.slots
}

assert ThemeRefHasThemePart {
  ValidThemeFonts implies (all r: RunFontRef | some ThemePart and r.slot in ThemePart.slots)
}

assert UniqueFontTableDecls {
  all disj a, b: FontTable.decls | a.fname != b.fname
}

pred hasValidThemeFont {
  ValidThemeFonts and (some RunFontRef) and (some FontTable.decls)
}

run hasValidThemeFont for 3
check ThemeRefHasThemePart for 4
check UniqueFontTableDecls for 4

/** Corpus fixture: document references theme fonts when /word/theme/theme1.xml is absent. */
pred corpus_missingThemePart {
  (some FontTable.decls) and
  (some RunFontRef) and
  (no ThemePart)
}

run corpus_missingThemePart for 3
