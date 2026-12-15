/-
  PDF page geometry boxes, rotation normalization, UserUnit scaling, and page-tree attribute inheritance.
  Facts: ISO 32000-1 / 32000-2 §7.7.3 (Page Tree, Inheritable Attributes, UserUnit, CropBox/MediaBox).
-/
namespace OfficeFormatFacts.PdfPagesBoxes

/-- Clamp a page box (`CropBox`) to the enclosing `MediaBox` (`CropBox ∩ MediaBox`). -/
def clampBoxToMedia (mX0 mY0 mX1 mY1 cX0 cY0 cX1 cY1 : Int) : Int × Int × Int × Int :=
  (max mX0 cX0, max mY0 cY0, min mX1 cX1, min mY1 cY1)

theorem clamp_preserves_media (mX0 mY0 mX1 mY1 : Int) :
    clampBoxToMedia mX0 mY0 mX1 mY1 mX0 mY0 mX1 mY1 = (mX0, mY0, mX1, mY1) := by
  simp [clampBoxToMedia]

theorem clamp_within_media (mX0 mY0 mX1 mY1 cX0 cY0 cX1 cY1 : Int) :
    let r := clampBoxToMedia mX0 mY0 mX1 mY1 cX0 cY0 cX1 cY1
    mX0 ≤ r.1 ∧ mY0 ≤ r.2.1 ∧ r.2.2.1 ≤ mX1 ∧ r.2.2.2 ≤ mY1 := by
  dsimp only [clampBoxToMedia]
  refine ⟨?_, ?_, ?_, ?_⟩ <;> simp only [Int.max_def, Int.min_def] <;> split <;> omega

/-- Normalize PDF `/Rotate` degrees into `{0, 90, 180, 270}`. -/
def normPageRotate (deg : Int) : Nat :=
  (((deg.emod 360) / 90) * 90).toNat

theorem normRotate_lt_360 (deg : Int) : normPageRotate deg < 360 := by
  unfold normPageRotate
  have hlo : 0 ≤ deg.emod 360 := Int.emod_nonneg deg (by omega)
  have hhi : deg.emod 360 < 360 := Int.emod_lt_of_pos deg (by decide)
  omega

theorem normRotate_neg90 : normPageRotate (-90) = 270 := by decide
theorem normRotate_360 : normPageRotate 360 = 0 := by decide

/-- Compute effective page dimension in default user space points (`UserUnit` scaled by 100, where `1.0 = 100`). -/
def effectivePageDimPts (rawPts userUnitScaled100 : Nat) : Nat :=
  (rawPts * userUnitScaled100) / 100

theorem userUnit_identity (rawPts : Nat) :
    effectivePageDimPts rawPts 100 = rawPts := by
  unfold effectivePageDimPts
  omega

/-- Inherit an optional page-tree attribute: page-level value overrides parent `/Pages` value. -/
def inheritPageAttr (page? parent? : Option String) : Option String :=
  page? <|> parent?

theorem page_overrides_parent (p a : String) :
    inheritPageAttr (some p) (some a) = some p := rfl

theorem missing_page_inherits_parent (a : String) :
    inheritPageAttr none (some a) = some a := rfl

end OfficeFormatFacts.PdfPagesBoxes
