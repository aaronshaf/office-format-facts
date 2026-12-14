/-
  Spreadsheet view zoom clamping, gridline/RTL defaults, outline level limits (0..7),
  and explicit custom row height resolution.
  Facts: facts/sml-views-outlines.json, facts/odf-spreadsheet-views-outlines.json
-/
namespace OfficeFormatFacts.SpreadsheetViewsOutlines

def MAX_OUTLINE_LEVEL : Nat := 7
def MIN_SHEET_ZOOM : Nat := 10
def MAX_SHEET_ZOOM : Nat := 400
def DEFAULT_ROW_HEIGHT_PT : Nat := 15

def clampSheetZoom (z? : Option Nat) : Nat :=
  match z? with
  | none => 100
  | some z =>
    if z < MIN_SHEET_ZOOM then MIN_SHEET_ZOOM
    else if z > MAX_SHEET_ZOOM then MAX_SHEET_ZOOM
    else z

theorem zoom_omitted_is_100 :
    clampSheetZoom none = 100 := rfl

theorem zoom_clamp_bounds (z : Nat) :
    MIN_SHEET_ZOOM ≤ clampSheetZoom (some z) ∧ clampSheetZoom (some z) ≤ MAX_SHEET_ZOOM := by
  unfold clampSheetZoom MIN_SHEET_ZOOM MAX_SHEET_ZOOM
  dsimp only
  by_cases h1 : z < 10
  · simp [h1]
  · by_cases h2 : z > 400
    · simp [h1, h2]
    · simp [h1, h2]; omega

def isValidOutlineLevel (lvl : Nat) : Bool :=
  lvl ≤ MAX_OUTLINE_LEVEL

theorem outline_7_valid : isValidOutlineLevel 7 = true := by decide
theorem outline_8_invalid : isValidOutlineLevel 8 = false := by decide

def odfGroupDepthToOoxml (depth : Nat) : Nat :=
  min depth MAX_OUTLINE_LEVEL

theorem odf_depth_bounded (d : Nat) :
    isValidOutlineLevel (odfGroupDepthToOoxml d) = true := by
  simp [isValidOutlineLevel, odfGroupDepthToOoxml, MAX_OUTLINE_LEVEL, Nat.min_le_right]

def resolveSheetViewFlags (showGrid? rtl? : Option Bool) : Bool × Bool :=
  (showGrid?.getD true, rtl?.getD false)

theorem sheet_view_defaults :
    resolveSheetViewFlags none none = (true, false) := rfl

def resolveRowHeightPt (customHeight? : Option Bool) (ht? defaultHt? : Option Nat) : Nat :=
  let fallback := defaultHt?.getD DEFAULT_ROW_HEIGHT_PT
  if customHeight?.getD false then ht?.getD fallback else fallback

theorem row_height_ignores_ht_without_custom (ht : Nat) :
    resolveRowHeightPt (some false) (some ht) none = DEFAULT_ROW_HEIGHT_PT := rfl

end OfficeFormatFacts.SpreadsheetViewsOutlines
