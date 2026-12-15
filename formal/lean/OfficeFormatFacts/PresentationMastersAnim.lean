namespace OfficeFormatFacts.PresentationMastersAnim

/-- Slide background cascade: `sld -> sldLayout -> sldMaster -> "white"`. -/
def resolveSlideBg (sldBg layoutBg masterBg : Option String) : String :=
  match sldBg with
  | some b => b
  | none =>
    match layoutBg with
    | some b => b
    | none =>
      match masterBg with
      | some b => b
      | none => "white"

theorem sld_bg_wins (b : String) (l m : Option String) :
    resolveSlideBg (some b) l m = b := rfl

/-- OOXML `ppaction://` jump verb -> ODF `presentation:action` token. -/
def ppactionJumpToOdf (jump : String) : Option String :=
  match jump with
  | "nextslide" => some "next-page"
  | "previousslide" => some "previous-page"
  | "firstslide" => some "first-page"
  | "lastslide" => some "last-page"
  | "endshow" => some "stop"
  | _ => none

/-- Safe-viewer classifier for `ppaction://` verbs (`program` is unsafe). -/
def isSafePpaction (actionUri : String) : Bool :=
  !actionUri.startsWith "ppaction://program" && !actionUri.startsWith "ppaction://hlinkfile"

/-- Master decorative shape visibility: visible iff both layout and slide allow `showMasterSp`. -/
def masterShapesVisible (layoutShow slideShow : Bool) : Bool :=
  layoutShow && slideShow

/-- Normalized `p:animMotion` coordinate (scaled by 1000) to EMU given slide dimension `sldDimEmu`. -/
def motionNormToEmu (normMilli sldDimEmu : Int) : Int :=
  (normMilli * sldDimEmu) / 1000

/-- PresentationML `p:animRot` 1/60000th degree to whole degrees. -/
def animRotToWholeDeg (sixtyThousandths : Int) : Int :=
  sixtyThousandths / 60000

end OfficeFormatFacts.PresentationMastersAnim
