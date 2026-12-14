/-
  OpenFormula & SpreadsheetML error tokens, matrix counts, sheet quoting, and 1904 epoch alignment.
  Facts: facts/sml-formulas-errors-arrays.json, facts/odf-openformula-errors-arrays.json
-/
namespace OfficeFormatFacts.FormulaSemantics

def CANONICAL_ERROR_COUNT : Nat := 7

def canonicalErrors : List String :=
  ["#NULL!", "#DIV/0!", "#VALUE!", "#REF!", "#NAME?", "#NUM!", "#N/A"]

theorem canonicalErrors_len : canonicalErrors.length = CANONICAL_ERROR_COUNT := rfl

def isCanonicalError (s : String) : Bool :=
  canonicalErrors.contains s

def combineError (a b : Option String) : Option String :=
  match a with
  | some err => some err
  | none => b

theorem combineError_left_wins (e : String) (b : Option String) :
    combineError (some e) b = some e := rfl

theorem combineError_none_left (b : Option String) :
    combineError none b = b := rfl

def arrayCellCount (rows cols : Nat) : Nat := rows * cols

theorem arrayCellCount_comm (r c : Nat) :
    arrayCellCount r c = arrayCellCount c r := by
  simp [arrayCellCount, Nat.mul_comm]

def isIdentStart (c : Char) : Bool :=
  c.isAlpha || c == '_'

def isIdentCont (c : Char) : Bool :=
  c.isAlphanum || c == '_'

def needsSheetQuoting (name : String) : Bool :=
  match name.toList with
  | [] => true
  | c :: rest => !isIdentStart c || !rest.all isIdentCont

def EXCEL_1904_GAP_DAYS : Nat := 1462

def excelSerialToOffsetDays (date1904 : Bool) (serial : Nat) : Int :=
  if date1904 then (serial : Int) + (EXCEL_1904_GAP_DAYS : Int) else (serial : Int)

theorem epoch_1904_aligns_with_1900 (d : Nat) :
    excelSerialToOffsetDays true d = excelSerialToOffsetDays false (d + 1462) := by
  simp [excelSerialToOffsetDays, EXCEL_1904_GAP_DAYS]

end OfficeFormatFacts.FormulaSemantics
