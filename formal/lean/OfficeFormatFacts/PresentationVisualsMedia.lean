namespace OfficeFormatFacts.PresentationVisualsMedia

/-- ECMA-376 §20.1.8.55 `a:srcRect` cropped dimension in EMU given original size and `(start, end)` in 1/1000th % (100000 = 100%). -/
def cropDimEmu (origEmu startPer100k endPer100k : Int) : Int :=
  let kept := 100000 - startPer100k - endPer100k
  if kept <= 0 then 0 else (origEmu * kept) / 100000

theorem crop_zero_identity (orig : Int) :
    cropDimEmu orig 0 0 = orig := by
  simp only [cropDimEmu]
  omega

/-- ECMA-376 §20.1.4.2 `p:style` `idx` resolution: 0 = none, 1..999 = fmtScheme, 1001+ = bgFillStyleLst. -/
def styleRefListKind (idx : Nat) : String :=
  if idx == 0 then "none"
  else if idx <= 999 then "fmtScheme"
  else if idx >= 1001 then "bgFillStyleLst"
  else "invalid"

/-- ECMA-376 §21.1.2.1.1 `a:bodyPr` default inset in EMU: 91440 L/R, 45720 T/B when omitted. -/
def bodyPrInsetEmu (explicit : Option Nat) (isHorizontal : Bool) : Nat :=
  match explicit with
  | some v => v
  | none => if isHorizontal then 91440 else 45720

/-- OOXML `a:bodyPr/@anchor` -> ODF `draw:textarea-vertical-align`. -/
def pmlAnchorToOdf (anchor : String) : Option String :=
  match anchor with
  | "t" => some "top"
  | "ctr" => some "middle"
  | "b" => some "bottom"
  | "just" => some "justify"
  | _ => none

/-- MS-PPTX Morph transition `!!` explicit shape-pairing prefix check. -/
def isMorphExplicitPairName (name : String) : Bool :=
  name.startsWith "!!"

/-- ECMA-376 §21.1.2.2.7 hanging bullet first-line x-position (`marL + indent`, clamped >= 0). -/
def bulletFirstLineEmu (marL indent : Int) : Int :=
  max 0 (marL + indent)

/-- ODF `draw:glue-point` index classification: 0..3 built-in, 4+ custom. -/
def isCustomGluePoint (idx : Nat) : Bool :=
  idx >= 4

end OfficeFormatFacts.PresentationVisualsMedia
