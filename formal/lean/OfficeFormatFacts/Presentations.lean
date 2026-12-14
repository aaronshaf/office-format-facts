/-
  PresentationML hundredth-point units, slide/layout/master cascade, and placeholder mapping.
  Facts: facts/pml-slides-placeholders.json, facts/odf-presentation-slides.json
-/
namespace OfficeFormatFacts.Presentations

def HUNDREDTH_PT_PER_PT : Nat := 100
def hundredthPtToPtFloor (v : Nat) : Nat := v / HUNDREDTH_PT_PER_PT
def ptToHundredthPt (pt : Nat) : Nat := pt * HUNDREDTH_PT_PER_PT

theorem hundredthPt_roundtrip (pt : Nat) :
    hundredthPtToPtFloor (ptToHundredthPt pt) = pt := by
  unfold hundredthPtToPtFloor ptToHundredthPt HUNDREDTH_PT_PER_PT
  omega

def resolvePlaceholder (slideVal? layoutVal? masterVal? : Option String) : Option String :=
  slideVal? <|> layoutVal? <|> masterVal?

theorem slide_overrides_layout (sv : String) (lv mv : Option String) :
    resolvePlaceholder (some sv) lv mv = some sv := rfl

theorem layout_overrides_master (lv : String) (mv : Option String) :
    resolvePlaceholder none (some lv) mv = some lv := rfl

def pmlPhToOdfClass : String → Option String
  | "title"    => some "title"
  | "ctrTitle" => some "title"
  | "subTitle" => some "subtitle"
  | "body"     => some "outline"
  | "dt"       => some "date-time"
  | "ftr"      => some "footer"
  | "sldNum"   => some "page-number"
  | _          => none

/-- `p:bgRef/@idx` target list: 0 or 1000 = none, 1..999 = `a:fillStyleLst`, 1001+ = `a:bgFillStyleLst`. -/
def resolveBgRefKind (idx : Nat) : String :=
  if idx == 0 || idx == 1000 then "none"
  else if idx < 1000 then "fillStyleLst"
  else "bgFillStyleLst"

theorem resolveBgRefKind_zero_and_thousand :
    resolveBgRefKind 0 = "none" ∧ resolveBgRefKind 1000 = "none" := by
  decide

/-- Master shapes paint behind a slide only when both layout and slide `@showMasterSp` are true. -/
def showMasterShapes (layoutShow slideShow : Bool) : Bool :=
  layoutShow && slideShow

theorem showMasterShapes_false_if_slide_hides (l : Bool) :
    showMasterShapes l false = false := by
  cases l <;> rfl

/-- All 16 ECMA-376 `ST_PlaceholderType` tokens. -/
def isValidPlaceholderType (ph : String) : Bool :=
  ["title", "body", "ctrTitle", "subTitle", "dt", "sldNum", "ftr", "hdr",
   "obj", "chart", "tbl", "clipArt", "dgm", "media", "sldImg", "pic"].contains ph

theorem phType_hdr_valid : isValidPlaceholderType "hdr" = true := by native_decide

end OfficeFormatFacts.Presentations
