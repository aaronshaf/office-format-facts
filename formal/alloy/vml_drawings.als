module vml_drawings

/** Every VML <v:imagedata r:id="..."/> inside a <v:shape> must reference a part that the VML part's relationships define. */

sig VmlPart {}
sig VmlShapeType {}

one sig VmlDoc {
  definedParts: set VmlPart
}

sig VmlShape {
  stype: lone VmlShapeType,
  imgRel: lone VmlPart
}

pred WellFormed {
  all s: VmlShape | s.imgRel in VmlDoc.definedParts
}

assert EveryImgRelTargetExists {
  WellFormed implies (all s: VmlShape | s.imgRel in VmlDoc.definedParts)
}

pred hasValidVmlShape {
  WellFormed and (some s: VmlShape | some s.imgRel) and (some VmlDoc.definedParts)
}

run hasValidVmlShape for 3
check EveryImgRelTargetExists for 4

/** Corpus fixture: a v:imagedata r:id targets a part absent from the VML relationships. */
pred corpus_vmlDanglingImg {
  (some VmlDoc.definedParts) and
  (some s: VmlShape | some s.imgRel and s.imgRel not in VmlDoc.definedParts)
}

run corpus_vmlDanglingImg for 3
