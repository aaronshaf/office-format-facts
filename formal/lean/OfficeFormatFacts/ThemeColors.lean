/-
  Theme clrMap slot lookup, bounded sRGB channel tint/shade math, and gradient stop clamping.
  Facts: facts/dml-theme-colors.json, facts/odf-colors-gradients.json
-/
namespace OfficeFormatFacts.ThemeColors

def SCHEME_SLOTS_COUNT : Nat := 12

def resolveClrMapSlot (slot : String) : String :=
  if slot == "bg1" then "lt1"
  else if slot == "tx1" then "dk1"
  else if slot == "bg2" then "lt2"
  else if slot == "tx2" then "dk2"
  else slot

theorem clrMap_bg1 : resolveClrMapSlot "bg1" = "lt1" := rfl
theorem clrMap_accent1 : resolveClrMapSlot "accent1" = "accent1" := rfl

def applyTint (c tint100k : Nat) : Nat :=
  c.min 255 + ((255 - c.min 255) * tint100k.min 100000) / 100000

theorem applyTint_le_255 (c tint100k : Nat) :
    applyTint c tint100k ≤ 255 := by
  unfold applyTint
  have hc : c.min 255 ≤ 255 := Nat.min_le_right c 255
  have ht : tint100k.min 100000 ≤ 100000 := Nat.min_le_right tint100k 100000
  have hmul : (255 - c.min 255) * tint100k.min 100000 ≤ (255 - c.min 255) * 100000 :=
    Nat.mul_le_mul_left _ ht
  have hdiv : ((255 - c.min 255) * tint100k.min 100000) / 100000 ≤
      ((255 - c.min 255) * 100000) / 100000 :=
    Nat.div_le_div_right hmul
  rw [Nat.mul_div_cancel _ (by decide)] at hdiv
  omega

theorem applyTint_zero_id (c : Nat) (hc : c ≤ 255) :
    applyTint c 0 = c := by
  unfold applyTint
  have hm : c.min 255 = c := Nat.min_eq_left hc
  simp [hm]

def applyShade (c shade100k : Nat) : Nat :=
  (c.min 255 * shade100k.min 100000) / 100000

theorem applyShade_le_255 (c shade100k : Nat) :
    applyShade c shade100k ≤ 255 := by
  unfold applyShade
  have hc : c.min 255 ≤ 255 := Nat.min_le_right c 255
  have hs : shade100k.min 100000 ≤ 100000 := Nat.min_le_right shade100k 100000
  have hmul : c.min 255 * shade100k.min 100000 ≤ 255 * 100000 :=
    Nat.mul_le_mul hc hs
  have hdiv : (c.min 255 * shade100k.min 100000) / 100000 ≤ (255 * 100000) / 100000 :=
    Nat.div_le_div_right hmul
  rw [Nat.mul_div_cancel _ (by decide)] at hdiv
  exact hdiv

theorem applyShade_full_id (c : Nat) (hc : c ≤ 255) :
    applyShade c 100000 = c := by
  unfold applyShade
  have hm : c.min 255 = c := Nat.min_eq_left hc
  simp [hm, Nat.mul_div_cancel c (by decide : 100000 > 0)]

def clampGradStop (pos : Int) : Nat :=
  (Int.toNat pos).min 100000

theorem clampGradStop_le (pos : Int) :
    clampGradStop pos ≤ 100000 :=
  Nat.min_le_right _ _

end OfficeFormatFacts.ThemeColors
