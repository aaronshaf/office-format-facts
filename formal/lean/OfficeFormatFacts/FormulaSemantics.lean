/-
  OpenFormula & SpreadsheetML error tokens, matrix counts, sheet quoting, and 1904 epoch alignment.
  Wave 3 adds future-function (`_xlfn.`) prefix stripping, 1-based cell-metadata indices, SUM
  argument coercion, floor-signed MOD, 0^0, structured-reference specifiers, 3D sheet slices,
  and x14 data-bar axis positions.
  Facts: facts/sml-formulas-errors-arrays.json, facts/odf-openformula-errors-arrays.json,
         facts/formula-evaluator-semantics.json, facts/sml-modern-excel-extensions.json
-/
import OfficeFormatFacts.KernelStrings

namespace OfficeFormatFacts.FormulaSemantics

open OfficeFormatFacts.KernelStrings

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

/-- Strips a future-function prefix (`_xlfn._xlws.`, `_xlfn.`, or `_xlpm.`) from a stored
    function name. The longer `_xlfn._xlws.` prefix is tested first. -/
def stripXlfnPrefix (fnName : String) : String :=
  if startsWithK fnName "_xlfn._xlws." then (fnName.drop 12).toString
  else if startsWithK fnName "_xlfn." then (fnName.drop 6).toString
  else if startsWithK fnName "_xlpm." then (fnName.drop 6).toString
  else fnName

theorem strip_xlfn_xlookup : stripXlfnPrefix "_xlfn.XLOOKUP" = "XLOOKUP" := by
  decide

/-- Cell-metadata (`cm`) indices are 1-based; `0` means "no metadata" and is never a valid index. -/
def isValidCellMetadataIndex (cmOneBased metadataCount : Nat) : Bool :=
  cmOneBased >= 1 && cmOneBased <= metadataCount

theorem cm_zero_invalid (n : Nat) : isValidCellMetadataIndex 0 n = false := rfl

/-- SUM argument coercion: numbers always count; booleans and numeric text count only when
    supplied directly as scalars, never when read from a range reference. -/
def sumCoercesArg (isDirectScalar : Bool) (argKind : String) : Bool :=
  match argKind with
  | "number" => true
  | "bool" | "numericText" => isDirectScalar
  | _ => false

theorem sum_range_ignores_bool : sumCoercesArg false "bool" = false := rfl

theorem sum_scalar_coerces_bool : sumCoercesArg true "bool" = true := rfl

/-- Spreadsheet MOD: floor division, so the result takes the sign of the divisor `d`
    (Excel & OpenFormula). A zero divisor yields `none` (#DIV/0!). -/
def spreadsheetMod (n d : Int) : Option Int :=
  if d == 0 then none else some (n - d * Int.fdiv n d)

theorem mod_neg3_2_is_1 : spreadsheetMod (-3) 2 = some 1 := rfl

theorem mod_3_neg2_is_neg1 : spreadsheetMod 3 (-2) = some (-1) := rfl

/-- `0^0`: OpenFormula defines the result as 1; Excel returns #NUM!. -/
def powerZeroZeroResult (isOpenFormula : Bool) : String :=
  if isOpenFormula then "1" else "#NUM!"

theorem power00_excel_num : powerZeroZeroResult false = "#NUM!" := rfl

/-- Structured-reference item specifiers accepted inside `Table[[#...]]`. -/
def isValidStructuredRefSpecifier (spec : String) : Bool :=
  ["#All", "#Data", "#Headers", "#Totals", "#This Row"].contains spec

theorem structRef_thisRow_valid : isValidStructuredRefSpecifier "#This Row" = true := by
  decide

/-- Number of sheets covered by a 3D reference `Sheet1:SheetN`, given 0-based sheet indices.
    Out-of-range or reversed bounds yield `0`. -/
def threeDSheetSliceCount (startIdx endIdx totalSheets : Nat) : Nat :=
  if startIdx <= endIdx && endIdx < totalSheets then endIdx - startIdx + 1 else 0

theorem threeD_1_to_3_of_5 : threeDSheetSliceCount 1 3 5 = 3 := rfl

/-- x14 data-bar axis position (`x14:axisPosition`) values. -/
def isValidX14DataBarAxisPos (pos : String) : Bool :=
  ["automatic", "middle", "none"].contains pos

theorem x14_middle_valid : isValidX14DataBarAxisPos "middle" = true := by
  decide

end OfficeFormatFacts.FormulaSemantics
