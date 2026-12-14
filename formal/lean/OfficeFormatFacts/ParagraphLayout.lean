/-
  Paragraph layout rules: indents, line spacing, vertical gap collapse, alignment.
  Facts: facts/wml-paragraph-layout.json, facts/odf-paragraph-layout.json
-/
namespace OfficeFormatFacts.ParagraphLayout

def firstLineOffsetTwips (left firstLine hanging : Int) : Int :=
  if hanging > 0 then left - hanging else left + firstLine

theorem hanging_subtracts_from_left :
    firstLineOffsetTwips 720 0 360 = 360 := rfl

theorem hanging_beats_firstLine (left fl hanging : Int) (h : hanging > 0) :
    firstLineOffsetTwips left fl hanging = left - hanging := by
  simp [firstLineOffsetTwips, h]

def lineAutoPercent (line240 : Nat) : Nat :=
  (line240 * 100) / 240

theorem lineAuto_single : lineAutoPercent 240 = 100 := rfl
theorem lineAuto_oneAndHalf : lineAutoPercent 360 = 150 := rfl

def ooxmlParaGapTwips (afterPrev beforeCurr : Nat) (contextualSameStyle : Bool) : Nat :=
  if contextualSameStyle then 0 else max afterPrev beforeCurr

def odfParaGapTwips (afterPrev beforeCurr : Nat) (contextualSameStyle : Bool) : Nat :=
  if contextualSameStyle then 0 else afterPrev + beforeCurr

theorem ooxml_gap_le_odf_gap (a b : Nat) (c : Bool) :
    ooxmlParaGapTwips a b c ≤ odfParaGapTwips a b c := by
  cases c <;> simp [ooxmlParaGapTwips, odfParaGapTwips]
  omega

theorem contextual_zeroes_ooxml_gap (a b : Nat) :
    ooxmlParaGapTwips a b true = 0 := rfl

theorem contextual_zeroes_odf_gap (a b : Nat) :
    odfParaGapTwips a b true = 0 := rfl

inductive Align | start | end_ | center | justify
deriving DecidableEq, Repr

def alignName : Align → String
  | .start => "start"
  | .end_ => "end"
  | .center => "center"
  | .justify => "justify"

def wmlJcToAlign : String → Option Align
  | "both" => some .justify
  | "distribute" => some .justify
  | "center" => some .center
  | "left" | "start" => some .start
  | "right" | "end" => some .end_
  | _ => none

def odfAlignToAlign : String → Option Align
  | "justify" => some .justify
  | "center" => some .center
  | "left" | "start" => some .start
  | "right" | "end" => some .end_
  | _ => none

theorem align_odf_roundtrip (a : Align) :
    odfAlignToAlign (alignName a) = some a := by
  cases a <;> rfl

/-- ECMA-376 `ST_LineSpacingRule` values on `w:spacing/@w:lineRule`. -/
def isValidLineRule (r : String) : Bool :=
  ["auto", "exact", "atLeast"].contains r

/-- `w:widowControl` defaults to `true` when omitted on a paragraph. -/
def effectiveWidowControl : Option Bool → Bool
  | none => true
  | some b => b

theorem widowControl_default_true : effectiveWidowControl none = true := rfl

/-- Resolved line height in twips for `exact`, `atLeast`, and `auto` rules. -/
def effectiveLineHeightTwips (rule : String) (lineVal contentTwips : Nat) : Nat :=
  match rule with
  | "exact"   => lineVal
  | "atLeast" => max lineVal contentTwips
  | "auto"    => (contentTwips * lineVal) / 240
  | _         => contentTwips

theorem lineHeight_atLeast_ge_content (l c : Nat) :
    effectiveLineHeightTwips "atLeast" l c ≥ c := by
  unfold effectiveLineHeightTwips
  exact Nat.le_max_right l c

end OfficeFormatFacts.ParagraphLayout
