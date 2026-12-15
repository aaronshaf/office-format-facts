/-
  PDF graphics Current Transformation Matrix (CTM), PNG Paeth predictor, and standard blend modes.
  Facts: ISO 32000-1 / 32000-2 §8.3 (CTM), §7.4.4.4 (Flate/LZW Predictor 10..15), §11.3.5 (Blend Modes).
-/
namespace OfficeFormatFacts.PdfGraphicsCtm

/-- Apply 2D PDF affine CTM `[a b c d e f]` to point `(x, y)`: `(a*x + c*y + e, b*x + d*y + f)`. -/
def applyCtmPoint (a b c d e f x y : Int) : Int × Int :=
  (a * x + c * y + e, b * x + d * y + f)

theorem identity_ctm_fixes_point (x y : Int) :
    applyCtmPoint 1 0 0 1 0 0 x y = (x, y) := by
  unfold applyCtmPoint
  simp

/-- Exact PNG Paeth filter predictor used in PDF `/Predictor 10..15`:
    `p = a + b - c`, choosing the closest of `a`, `b`, `c` with `<=` tie-breaking `a`, then `b`, then `c`. -/
def pngPaethPredictor (a b c : Int) : Int :=
  let p := a + b - c
  let pa := (p - a).natAbs
  let pb := (p - b).natAbs
  let pc := (p - c).natAbs
  if pa ≤ pb && pa ≤ pc then a
  else if pb ≤ pc then b
  else c

theorem paeth_equal_inputs (x : Int) :
    pngPaethPredictor x x x = x := by
  unfold pngPaethPredictor
  have hp : x + x - x = x := by omega
  simp [hp]

theorem paeth_left_eq_upper_left (a b : Int) :
    pngPaethPredictor a b a = b := by
  unfold pngPaethPredictor
  have hp : a + b - a = b := by omega
  simp only [hp, Int.sub_self, Int.natAbs_zero]
  by_cases h : (b - a).natAbs = 0
  · have hba : a = b := by omega
    subst hba
    simp
  · have hpos : ¬ ((b - a).natAbs ≤ 0) := by omega
    simp [hpos]

/-- Check whether `m` is one of the 16 PDF standard separable/non-separable blend modes. -/
def isValidBlendMode (m : String) : Bool :=
  [ "Normal", "Multiply", "Screen", "Overlay",
    "Darken", "Lighten", "ColorDodge", "ColorBurn",
    "HardLight", "SoftLight", "Difference", "Exclusion",
    "Hue", "Saturation", "Color", "Luminosity" ].contains m

theorem blendMode_normal_valid : isValidBlendMode "Normal" = true := by native_decide
theorem blendMode_luminosity_valid : isValidBlendMode "Luminosity" = true := by native_decide
theorem blendMode_invalid : isValidBlendMode "Compatible" = false := by native_decide

end OfficeFormatFacts.PdfGraphicsCtm
