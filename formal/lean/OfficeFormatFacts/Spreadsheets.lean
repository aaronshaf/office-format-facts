/-
  Spreadsheet cell coordinates (bijective base-26), 1900/1904 date epochs, and shared string lookups.
  Facts: facts/sml-workbook-cells.json, facts/odf-spreadsheet-cells.json
-/
namespace OfficeFormatFacts.Spreadsheets

def EXCEL_1904_OFFSET_DAYS : Nat := 1462
def EXCEL_1900_FAKE_LEAP_SERIAL : Nat := 60

def colNameToIndex (s : String) : Option Nat :=
  let cs := s.toList
  if cs.isEmpty then none
  else cs.foldlM (fun acc c =>
    if 'A' ≤ c && c ≤ 'Z' then
      some (acc * 26 + (c.toNat - 'A'.toNat + 1))
    else none) 0

def indexToColName.go : Nat → Nat → List Char → List Char
  | 0, _, acc => acc
  | _ + 1, 0, acc => acc
  | fuel + 1, cur, acc =>
    let m := cur - 1
    let ch := Char.ofNat ('A'.toNat + (m % 26))
    indexToColName.go fuel (m / 26) (ch :: acc)

def indexToColName (n : Nat) : Option String :=
  if n == 0 then none
  else some (String.mk (indexToColName.go n n []))

def serial1900To1904 (d : Nat) : Option Nat :=
  if d ≥ EXCEL_1904_OFFSET_DAYS then some (d - EXCEL_1904_OFFSET_DAYS) else none

def serial1904To1900 (d : Nat) : Nat :=
  d + EXCEL_1904_OFFSET_DAYS

theorem serial1904_roundtrip (d : Nat) :
    serial1900To1904 (serial1904To1900 d) = some d := by
  simp only [serial1900To1904, serial1904To1900, EXCEL_1904_OFFSET_DAYS]
  have hge : d + 1462 ≥ 1462 := by omega
  simp [hge]

def isFake1900LeapSerial (date1904 : Bool) (serial : Nat) : Bool :=
  !date1904 && serial == EXCEL_1900_FAKE_LEAP_SERIAL

def resolveSharedString (sst : List String) (idx : Nat) : Option String :=
  sst[idx]?

theorem col_A_is_1 : colNameToIndex "A" = some 1 := by native_decide
theorem col_AA_is_27 : colNameToIndex "AA" = some 27 := by native_decide
theorem col_XFD_is_16384 : colNameToIndex "XFD" = some 16384 := by native_decide
theorem index_27_is_AA : indexToColName 27 = some "AA" := by native_decide
theorem fake_leap_serial_60 : isFake1900LeapSerial false 60 = true := rfl

/-- All 7 ECMA-376 `ST_CellType` values on `c/@t`. -/
def isValidCellType (t : String) : Bool :=
  ["b", "d", "e", "inlineStr", "n", "s", "str"].contains t

theorem cellType_d_valid : isValidCellType "d" = true := by native_decide

/-- `sheet/@state` defaults to `"visible"` when omitted. -/
def effectiveSheetState : Option String → String
  | none => "visible"
  | some "" => "visible"
  | some s => s

/-- XLSX maximum grid bounds: 16,384 columns (`XFD`) × 1,048,576 rows. -/
def isWithinXlsxGrid (col row : Nat) : Bool :=
  1 ≤ col && col ≤ 16384 && 1 ≤ row && row ≤ 1048576

theorem xfd_max_row_in_grid : isWithinXlsxGrid 16384 1048576 = true := by decide

end OfficeFormatFacts.Spreadsheets
