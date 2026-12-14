/-
  Spreadsheet page breaks (break-after vs break-before), print page order,
  paper size names, first-page gating, and &L/&C/&R header/footer section parsing.
  Facts: facts/sml-page-setup-breaks.json, facts/odf-spreadsheet-page-setup-breaks.json
-/
namespace OfficeFormatFacts.SpreadsheetPageSetup

def PAPER_LETTER_CODE : Nat := 1
def PAPER_A4_CODE : Nat := 9
def PAGE_ORDER_COUNT : Nat := 2

def ooxmlBreakAfterToOdfBefore (afterRow : Nat) : Nat :=
  afterRow + 1

def odfBreakBeforeToOoxmlAfter (beforeRow : Nat) : Option Nat :=
  if beforeRow ≥ 2 then some (beforeRow - 1) else none

theorem break_roundtrip (r : Nat) (hr : r ≥ 1) :
    odfBreakBeforeToOoxmlAfter (ooxmlBreakAfterToOdfBefore r) = some r := by
  unfold ooxmlBreakAfterToOdfBefore odfBreakBeforeToOoxmlAfter
  have hge : r + 1 ≥ 2 := by omega
  simp [hge]

def ooxmlPageOrderToOdf : String → Option String
  | "downThenOver" => some "ttb"
  | "overThenDown" => some "ltr"
  | _              => none

def odfPageOrderToOxml : String → Option String
  | "ttb" => some "downThenOver"
  | "ltr" => some "overThenDown"
  | _     => none

theorem pageOrder_roundtrip (s o : String) (h : ooxmlPageOrderToOdf s = some o) :
    odfPageOrderToOxml o = some s := by
  unfold ooxmlPageOrderToOdf at h
  split at h <;> cases h <;> rfl

def paperSizeName : Nat → Option String
  | 1  => some "letter"
  | 5  => some "legal"
  | 8  => some "a3"
  | 9  => some "a4"
  | 11 => some "a5"
  | _  => none

def resolveFirstPageNumber (useFirst : Bool) (num? : Option Nat) : Option Nat :=
  if useFirst then some (num?.getD 1) else none

theorem firstPage_disabled_none (n? : Option Nat) :
    resolveFirstPageNumber false n? = none := rfl

def appendToSec (sec : Nat) (ch : Char) (l c r : List Char) : List Char × List Char × List Char :=
  match sec with
  | 0 => (ch :: l, c, r)
  | 2 => (l, c, ch :: r)
  | _ => (l, ch :: c, r)

def parseSmlHeaderSections.go : List Char → Nat → List Char → List Char → List Char → String × String × String
  | [], _, l, c, r => (String.mk l.reverse, String.mk c.reverse, String.mk r.reverse)
  | '&' :: 'L' :: rest, _, l, c, r => parseSmlHeaderSections.go rest 0 l c r
  | '&' :: 'C' :: rest, _, l, c, r => parseSmlHeaderSections.go rest 1 l c r
  | '&' :: 'R' :: rest, _, l, c, r => parseSmlHeaderSections.go rest 2 l c r
  | '&' :: '&' :: rest, sec, l, c, r =>
    let (l', c', r') := appendToSec sec '&' l c r
    parseSmlHeaderSections.go rest sec l' c' r'
  | ch :: rest, sec, l, c, r =>
    let (l', c', r') := appendToSec sec ch l c r
    parseSmlHeaderSections.go rest sec l' c' r'

def parseSmlHeaderSections (raw : String) : String × String × String :=
  parseSmlHeaderSections.go raw.toList 1 [] [] []

theorem header_sections_lcr :
    parseSmlHeaderSections "&LConfidential&C&A&RPage &P of &N" =
      ("Confidential", "&A", "Page &P of &N") := by native_decide

theorem header_sections_amp_escape :
    parseSmlHeaderSections "R&&D Summary" = ("", "R&D Summary", "") := by native_decide

theorem header_sections_bare_is_center :
    parseSmlHeaderSections "Title Only" = ("", "Title Only", "") := by native_decide

end OfficeFormatFacts.SpreadsheetPageSetup
