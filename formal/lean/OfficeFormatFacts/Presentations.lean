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

theorem phType_hdr_valid : isValidPlaceholderType "hdr" = true := by decide

/-! ## Animation timing timeline resolution
  Facts: facts/pml-odp-animations-timing.json
  Pure Nat/Bool/String only: no Float, no sorry; proofs are kernel-checked decide/rfl. -/

/-- Total wall-clock duration of one animation: a cycle of `durMs` (doubled by the
    `autoRev` reverse pass) repeated `repeatCount` times. -/
def animTotalDurationMs (durMs repeatCount : Nat) (autoRev : Bool) : Nat :=
  let cycle := if autoRev then durMs * 2 else durMs
  cycle * repeatCount

theorem anim_autorev_doubles_cycle (durMs repeatCount : Nat) :
    animTotalDurationMs durMs repeatCount true
      = 2 * animTotalDurationMs durMs repeatCount false := by
  show (durMs * 2) * repeatCount = 2 * (durMs * repeatCount)
  rw [Nat.mul_right_comm, Nat.mul_comm]

/-- Static-viewer final-frame visibility. An exit effect hides the shape at the end of
    the timeline; otherwise an entrance effect leaves it shown; otherwise the initial
    visibility stands. -/
def animFinalFrameVisible (initiallyVisible : Bool) (hasEntrance hasExit : Bool) : Bool :=
  if hasExit then false
  else if hasEntrance then true
  else initiallyVisible

theorem anim_exit_hides_final_frame (initiallyVisible hasEntrance : Bool) :
    animFinalFrameVisible initiallyVisible hasEntrance true = false := by
  cases hasEntrance <;> rfl

/-- Initial-frame visibility: an entrance effect hides the shape before it plays. -/
def animInitialFrameVisible (initiallyVisible : Bool) (hasEntrance : Bool) : Bool :=
  if hasEntrance then false else initiallyVisible

theorem anim_entrance_hides_initial_frame (initiallyVisible : Bool) :
    animInitialFrameVisible initiallyVisible true = false := rfl

/-- Node types that wait for a user click before advancing. -/
def isClickTriggered (nodeType : String) : Bool :=
  nodeType == "clickEffect" || nodeType == "on-click"

theorem isClickTriggered_click_effect : isClickTriggered "clickEffect" = true := by decide

theorem isClickTriggered_with_effect_false : isClickTriggered "withEffect" = false := by decide

end OfficeFormatFacts.Presentations
