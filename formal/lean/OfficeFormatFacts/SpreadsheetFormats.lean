/-
  Spreadsheet number formats, shared formula relative shifts, named scopes, and freeze bounds.
  Facts: facts/sml-formats-formulas.json, facts/odf-spreadsheet-formats.json
-/
namespace OfficeFormatFacts.SpreadsheetFormats

def CUSTOM_NUMFMT_MIN_ID : Nat := 164
def MAX_NUMFMT_SECTIONS : Nat := 4

def classifyBuiltinNumFmt (numFmtId : Nat) : String :=
  if numFmtId = 0 then "general"
  else if numFmtId ≥ 1 ∧ numFmtId ≤ 4 then "number"
  else if numFmtId = 9 ∨ numFmtId = 10 then "percent"
  else if (numFmtId ≥ 14 ∧ numFmtId ≤ 17) ∨ numFmtId = 22 then "datetime"
  else if numFmtId ≥ 18 ∧ numFmtId ≤ 21 then "time"
  else if numFmtId = 49 then "text"
  else if numFmtId ≥ 164 then "custom"
  else "other"

theorem builtinNumFmt_custom (id : Nat) (h : id ≥ 164) :
    classifyBuiltinNumFmt id = "custom" := by
  unfold classifyBuiltinNumFmt
  repeat (split <;> (try rfl) <;> (try omega))

def selectNumFmtSection (secCount : Nat) (val : Int) (isText : Bool) : Nat :=
  if secCount ≤ 1 then 0
  else if isText = true then
    if secCount ≥ 4 then 3 else 0
  else if secCount = 2 then
    if val < 0 then 1 else 0
  else
    if val > 0 then 0 else if val < 0 then 1 else 2

theorem selectNumFmtSection_lt4 (secCount : Nat) (val : Int) (isText : Bool) :
    selectNumFmtSection secCount val isText < 4 := by
  unfold selectNumFmtSection
  repeat (split <;> try omega)

theorem selectNumFmtSection_single (val : Int) (isText : Bool) :
    selectNumFmtSection 1 val isText = 0 := rfl

def shiftAxis (isAbs : Bool) (coord : Nat) (delta : Int) : Nat :=
  if isAbs then coord else Int.toNat ((coord : Int) + delta)

theorem shiftAxis_abs (coord : Nat) (delta : Int) :
    shiftAxis true coord delta = coord := rfl

theorem shiftAxis_zero (isAbs : Bool) (coord : Nat) :
    shiftAxis isAbs coord 0 = coord := by
  cases isAbs <;> simp [shiftAxis]

theorem shiftAxis_rel_roundtrip (coord d : Nat) :
    shiftAxis false (shiftAxis false coord (d : Int)) (-(d : Int)) = coord := by
  simp only [shiftAxis, Bool.false_eq_true, ↓reduceIte]
  rw [← Int.natCast_add, Int.toNat_natCast, Int.natCast_add, Int.add_neg_cancel_right, Int.toNat_natCast]

def resolveDefinedNameScope (hasLocalSheet : Bool) (localSheetId activeSheetId : Nat) : Bool :=
  (!hasLocalSheet) || (localSheetId == activeSheetId)

theorem workbook_name_visible_everywhere (lid aid : Nat) :
    resolveDefinedNameScope false lid aid = true := rfl

def effectiveFreezeSplit (splitVal : Int) (maxBound : Nat) : Nat :=
  (Int.toNat splitVal).min maxBound

theorem effectiveFreezeSplit_le (s : Int) (m : Nat) :
    effectiveFreezeSplit s m ≤ m :=
  Nat.min_le_right _ _

theorem effectiveFreezeSplit_neg (s : Int) (m : Nat) (h : s < 0) :
    effectiveFreezeSplit s m = 0 := by
  unfold effectiveFreezeSplit
  have h0 : Int.toNat s = 0 := by omega
  simp [h0]

end OfficeFormatFacts.SpreadsheetFormats
