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

end OfficeFormatFacts.Presentations
