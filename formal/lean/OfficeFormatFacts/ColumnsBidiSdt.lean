/-
  Multi-column geometry, BiDi writing mode, outline levels, and AlternateContent branch selection.
  Facts: facts/wml-columns-bidi-sdt.json, facts/odf-columns-bidi-sections.json
-/
namespace OfficeFormatFacts.ColumnsBidiSdt

def equalColumnWidthTwips (contentWidthTwips numCols gapTwips : Nat) : Nat :=
  if numCols ≤ 1 then contentWidthTwips
  else (contentWidthTwips - (numCols - 1) * gapTwips) / numCols

theorem equalColumnWidth_single (w g : Nat) :
    equalColumnWidthTwips w 1 g = w := by
  simp [equalColumnWidthTwips]

def wmlBidiToOdfWritingMode (bidi : Bool) : String :=
  if bidi then "rl-tb" else "lr-tb"

def wmlOutlineToOdfLevel (lvl : Nat) : Option Nat :=
  if lvl < 9 then some (lvl + 1) else none

theorem outline_9_is_body : wmlOutlineToOdfLevel 9 = none := rfl

def selectAlternateBranch (supported : List String) : List (String × String) → String → String
  | [], fallback => fallback
  | (req, val) :: rest, fallback =>
    if supported.contains req then val else selectAlternateBranch supported rest fallback

theorem no_supported_uses_fallback :
    ∀ (choices : List (String × String)) (fb : String),
      selectAlternateBranch [] choices fb = fb
  | [], _ => rfl
  | _ :: rest, fb => by
    simp [selectAlternateBranch, no_supported_uses_fallback rest fb]

/-- All 10 ODF 1.4 §20.404 `style:writing-mode` tokens. -/
def isValidOdfWritingMode (wm : String) : Bool :=
  ["lr-tb", "lr", "rl-tb", "rl", "tb-rl", "tb", "tb-lr", "sideways-rl", "sideways-lr", "page"].contains wm

theorem sideways_lr_valid : isValidOdfWritingMode "sideways-lr" = true := by native_decide

/-- ODF `text:section/@text:display` visibility evaluation. -/
def sectionDisplayVisible (display : String) (condMet : Bool) : Bool :=
  match display with
  | "true" => true
  | "none" => false
  | "condition" => condMet
  | _ => true

/-- WordprocessingML `w:cols` supports 1..45 columns. -/
def clampWmlColsCount (n : Nat) : Nat := min (max n 1) 45

theorem clampWmlColsCount_bounds (n : Nat) : 1 ≤ clampWmlColsCount n ∧ clampWmlColsCount n ≤ 45 := by
  unfold clampWmlColsCount
  omega

end OfficeFormatFacts.ColumnsBidiSdt
