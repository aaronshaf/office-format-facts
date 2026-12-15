module pdf_ocg

/** Every Optional Content Group referenced by an /OCMD /OCGs entry or /OCProperties/D/OFF list must be declared in /OCProperties/OCGs. */

abstract sig Ocg {}
one sig G1, G2, G3 extends Ocg {}

one sig OcProperties {
  declared: set Ocg,
  defaultOff: set Ocg
}

sig Ocmd {
  ocgs: set Ocg
}

pred ValidOcgConfig {
  OcProperties.defaultOff in OcProperties.declared
  all ocmd: Ocmd | ocmd.ocgs in OcProperties.declared
}

assert NoUndeclaredOcgRef {
  ValidOcgConfig implies (
    OcProperties.defaultOff in OcProperties.declared and
    (all ocmd: Ocmd | ocmd.ocgs in OcProperties.declared)
  )
}

pred hasValidOcgConfig {
  ValidOcgConfig and (some Ocmd) and (some OcProperties.declared)
}

run hasValidOcgConfig for 3
check NoUndeclaredOcgRef for 4

/** Corpus fixture: an OCMD references an OCG not declared in /OCProperties/OCGs. */
pred corpus_pdfDanglingOcg {
  (some OcProperties.declared) and
  (some ocmd: Ocmd | (some ocmd.ocgs) and (some ocg: ocmd.ocgs | ocg not in OcProperties.declared))
}

run corpus_pdfDanglingOcg for 3
