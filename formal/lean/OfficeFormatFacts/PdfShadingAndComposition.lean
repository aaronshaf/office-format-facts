namespace OfficeFormatFacts.PdfShadingAndComposition

/-- ISO 32000 §11.3.3 union alpha in milli-units [0..1000]: a_r = a_b + a_s - (a_b * a_s) / 1000. -/
def pdfUnionAlphaMilli (ab as_ : Nat) : Nat :=
  ab + as_ - (ab * as_) / 1000

theorem union_alpha_zero_left (as_ : Nat) : pdfUnionAlphaMilli 0 as_ = as_ := by
  unfold pdfUnionAlphaMilli
  simp

/-- ISO 32000 §11.3.5.2 Multiply blend in milli-units [0..1000]. -/
def pdfBlendMultiplyMilli (cb cs : Nat) : Nat :=
  (cb * cs) / 1000

/-- ISO 32000 §11.3.5.2 Screen blend in milli-units [0..1000]. -/
def pdfBlendScreenMilli (cb cs : Nat) : Nat :=
  cb + cs - (cb * cs) / 1000

/-- ISO 32000 §11.3.5.2 Difference blend in milli-units [0..1000]. -/
def pdfBlendDiffMilli (cb cs : Int) : Nat :=
  (cb - cs).natAbs

/-- ISO 32000 §11.3.5.3 exact PDF RGB luminosity in milli-units: 0.30*R + 0.59*G + 0.11*B. -/
def pdfLuminosityMilli (r g b : Nat) : Nat :=
  (300 * r + 590 * g + 110 * b) / 1000

theorem lum_white_is_1000 : pdfLuminosityMilli 1000 1000 1000 = 1000 := rfl

/-- ISO 32000 §12.3.3 outline item is initially collapsed when /Count < 0. -/
def pdfOutlineInitiallyCollapsed (count : Int) : Bool :=
  count < 0

/-- ISO 32000 §7.7.2 /PageLayout modes placing page 1 solo on the right (book cover). -/
def pdfPageSpreadSoloCover (layout : String) : Bool :=
  layout == "TwoPageRight" || layout == "TwoColumnRight"

end OfficeFormatFacts.PdfShadingAndComposition
