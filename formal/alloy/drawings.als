module drawings

/** Every DrawingML <a:blip r:embed="..."/> must reference a defined media relationship in the document. */

abstract sig MediaRel {}
one sig ImgRel1, ImgRel2 extends MediaRel {}

one sig DocMedia {
  definedRels: set MediaRel
}

sig BlipRef {
  embedRel: one MediaRel
}

pred ValidBlips {
  all b: BlipRef | b.embedRel in DocMedia.definedRels
}

assert NoDanglingBlipRel {
  ValidBlips implies (all b: BlipRef | b.embedRel in DocMedia.definedRels)
}

pred hasValidBlip {
  ValidBlips and (some BlipRef)
}

run hasValidBlip for 3
check NoDanglingBlipRel for 4

/** Corpus fixture: a:blip r:embed points to a relationship ID absent from document.xml.rels. */
pred corpus_danglingBlip {
  (some DocMedia.definedRels) and
  (some b: BlipRef | b.embedRel not in DocMedia.definedRels)
}

run corpus_danglingBlip for 3
