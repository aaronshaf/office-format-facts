/-
  Drawings, inline vs anchor placement, EMU-to-pixel scaling, and crop clamping (CC0).
  Facts: facts/wml-drawings-images.json, facts/odf-frames-images.json
-/
namespace OfficeFormatFacts.Drawings

def EMU_PER_INCH : Nat := 914400
def EMU_PER_PX_96 : Nat := 9525

def emuToPxFloor (emu dpi : Nat) : Nat :=
  (emu * dpi) / EMU_PER_INCH

theorem emu_96dpi_inch_exact : emuToPxFloor EMU_PER_INCH 96 = 96 := by decide
theorem emu_96dpi_step : EMU_PER_PX_96 * 96 = EMU_PER_INCH := by decide

def croppedExtent (total leftPct1000 rightPct1000 : Nat) : Nat :=
  if leftPct1000 + rightPct1000 ≥ 100000 then 0
  else (total * (100000 - (leftPct1000 + rightPct1000))) / 100000

theorem croppedExtent_le_total (total l r : Nat) :
    croppedExtent total l r ≤ total := by
  unfold croppedExtent
  split
  · exact Nat.zero_le total
  · have hmul : total * (100000 - (l + r)) ≤ total * 100000 :=
      Nat.mul_le_mul_left total (Nat.sub_le 100000 (l + r))
    calc
      (total * (100000 - (l + r))) / 100000 ≤ (total * 100000) / 100000 :=
        Nat.div_le_div_right hmul
      _ = total := Nat.mul_div_cancel total (by decide)

inductive WrapMode | none | square | topAndBottom
deriving DecidableEq, Repr

def wmlWrapToOdf : String → Option String
  | "wrapNone" => some "run-through"
  | "wrapSquare" => some "parallel"
  | "wrapTopAndBottom" => some "none"
  | "wrapTight" => some "dynamic"
  | "wrapThrough" => some "dynamic"
  | _ => none

def wmlDrawingAnchorToOdf : String → Option String
  | "inline" => some "as-char"
  | "anchor" => some "paragraph"
  | _ => none

end OfficeFormatFacts.Drawings
