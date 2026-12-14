/-
  Presentation hidden slides, p:hf visibility flags, DrawingML autofit scaling, and outline bullets.
  Facts: facts/pml-layout-text-hf.json, facts/odf-presentation-layout-text-hf.json
-/
namespace OfficeFormatFacts.PresentationTextLayout

def MAX_OUTLINE_LEVELS : Nat := 9
def DEFAULT_FONT_SCALE : Nat := 100000
def MIN_FONT_SCALE : Nat := 1000
def DEFAULT_LR_INSET_EMU : Nat := 91440
def DEFAULT_TB_INSET_EMU : Nat := 45720

def isSlideHidden (showAttr? : Option Bool) : Bool :=
  !(showAttr?.getD true)

theorem omitted_show_is_visible :
    isSlideHidden none = false := rfl

theorem show_false_is_hidden :
    isSlideHidden (some false) = true := rfl

def isHfSlotEnabled (flag? : Option Bool) : Bool :=
  flag?.getD true

theorem omitted_hf_flag_enabled :
    isHfSlotEnabled none = true := rfl

def clampFontScale (raw : Nat) : Nat :=
  max MIN_FONT_SCALE (min DEFAULT_FONT_SCALE raw)

theorem clampFontScale_bounds (raw : Nat) :
    MIN_FONT_SCALE ≤ clampFontScale raw ∧ clampFontScale raw ≤ DEFAULT_FONT_SCALE := by
  unfold clampFontScale MIN_FONT_SCALE DEFAULT_FONT_SCALE
  omega

theorem clampFontScale_idempotent (raw : Nat) :
    clampFontScale (clampFontScale raw) = clampFontScale raw := by
  unfold clampFontScale MIN_FONT_SCALE DEFAULT_FONT_SCALE
  omega

def scaledFontHundredthPt (baseHundredthPt fontScale : Nat) : Nat :=
  (baseHundredthPt * clampFontScale fontScale) / DEFAULT_FONT_SCALE

theorem scaledFont_full_scale (b : Nat) :
    scaledFontHundredthPt b DEFAULT_FONT_SCALE = b := by
  have h : clampFontScale DEFAULT_FONT_SCALE = DEFAULT_FONT_SCALE := by decide
  unfold scaledFontHundredthPt
  rw [h, DEFAULT_FONT_SCALE]
  exact Nat.mul_div_cancel b (by decide)

def clampOutlineLevel (lvl : Nat) : Nat :=
  min lvl (MAX_OUTLINE_LEVELS - 1)

theorem clampOutlineLevel_lt_max (lvl : Nat) :
    clampOutlineLevel lvl < MAX_OUTLINE_LEVELS := by
  unfold clampOutlineLevel MAX_OUTLINE_LEVELS
  omega

def odfListDepthToOutlineLevel (depth : Nat) : Nat :=
  clampOutlineLevel (depth - 1)

theorem odfListDepth_zero_or_one :
    odfListDepthToOutlineLevel 0 = 0 ∧ odfListDepthToOutlineLevel 1 = 0 := by
  decide

def resolveBulletKind (buNone : Bool) (buChar? buAutoNum? : Option String) (inherited : String) : String :=
  if buNone then "none"
  else match buChar? with
    | some _ => "char"
    | none =>
      match buAutoNum? with
      | some _ => "autoNum"
      | none => inherited

theorem buNone_clears_inherited (c a : Option String) (inh : String) :
    resolveBulletKind true c a inh = "none" := rfl

end OfficeFormatFacts.PresentationTextLayout
