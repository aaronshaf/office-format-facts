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

/-- Snap line height upward to an integer multiple of `gridPitchTwips` when document grid snapping is enabled. -/
def snapLineHeightToGrid (lineHeightTwips gridPitchTwips : Nat) (snapEnabled : Bool) : Nat :=
  if snapEnabled && gridPitchTwips > 0 then
    ((lineHeightTwips + gridPitchTwips - 1) / gridPitchTwips) * gridPitchTwips
  else lineHeightTwips

theorem snapLineHeightToGrid_disabled (h p : Nat) :
    snapLineHeightToGrid h p false = h := by
  simp [snapLineHeightToGrid]

/-- ODF `fo:line-height` precedence over `style:line-height-at-least` and `style:line-spacing`. -/
def odfEffectiveLineHeight (foKind : String) (foVal atLeastVal extraSpacing contentTwips : Nat) : Nat :=
  match foKind with
  | "normal" => contentTwips
  | "fixed"  => foVal
  | "pct"    => (contentTwips * foVal) / 100
  | _        => max atLeastVal (contentTwips + extraSpacing)

theorem odf_normal_ignores_atLeast (a e c : Nat) :
    odfEffectiveLineHeight "normal" 0 a e c = c := rfl

/-- DrawingML `a:spcPct` minus `a:normAutofit/@lnSpcReduction` (clamped at 0). -/
def dmlEffectiveLinePct (spcPct lnSpcReduction : Nat) : Nat :=
  spcPct - lnSpcReduction

theorem dml_reduction_le_base (base red : Nat) :
    dmlEffectiveLinePct base red ≤ base := Nat.sub_le base red

/-- OOXML `w:textAlignment` -> ODF `style:vertical-align` mapping. -/
def wmlTextAlignToOdf : String → Option String
  | "top"      => some "top"
  | "center"   => some "middle"
  | "baseline" => some "baseline"
  | "bottom"   => some "bottom"
  | "auto"     => some "auto"
  | _          => none

theorem wml_center_to_odf_middle : wmlTextAlignToOdf "center" = some "middle" := rfl

/-- Word `auto` line height with an inline drawing: `line240` scales text height, not the inline image height. -/
def wmlAutoLineWithInlineObj (textHeightTwips line240 inlineObjTwips : Nat) : Nat :=
  let scaledText := (textHeightTwips * line240) / 240
  let extraLeading := scaledText - textHeightTwips
  max scaledText (inlineObjTwips + extraLeading)

theorem wmlAutoLine_ge_inline (t l i : Nat) :
    wmlAutoLineWithInlineObj t l i ≥ i := by
  simp only [wmlAutoLineWithInlineObj]
  exact Nat.le_trans (Nat.le_add_right i _) (Nat.le_max_right _ _)

/-- Baseline offset from top of an `exact` line box (`exactTwips - descentTwips`). -/
def wmlExactBaselineY (exactTwips descentTwips : Nat) : Nat :=
  exactTwips - descentTwips

theorem wmlExactBaselineY_le_exact (e d : Nat) :
    wmlExactBaselineY e d ≤ e := Nat.sub_le e d

/-- Empty paragraph line box height in twips from paragraph-mark font size (half-points) and `line240`. -/
def emptyParaLineHeight (pMarkFontHalfPts line240 : Nat) : Nat :=
  ((pMarkFontHalfPts * 10) * line240) / 240

theorem emptyParaLineHeight_pos (hp : Nat) (h : hp > 0) :
    emptyParaLineHeight hp 240 > 0 := by
  unfold emptyParaLineHeight
  omega

/-- PDF visual selection line height in points from `/Ascent`, `|/Descent|`, and font size `T_fs`. -/
def pdfVisualLineHeightPts (ascentThousandths descentAbsThousandths fontSizePts : Nat) : Nat :=
  ((ascentThousandths + descentAbsThousandths) * fontSizePts) / 1000

end OfficeFormatFacts.ParagraphLayout
