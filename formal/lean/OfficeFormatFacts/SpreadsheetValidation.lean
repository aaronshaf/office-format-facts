/-
  Spreadsheet comments author bounds, data validation predicates, and cell protection rules.
  Facts: facts/sml-comments-validation.json, facts/odf-spreadsheet-annotations-validation.json
-/
namespace OfficeFormatFacts.SpreadsheetValidation

def VALIDATION_TYPE_COUNT : Nat := 8

def isCellLocked (sheetProtected : Bool) (cellLockedAttr : Option Bool) : Bool :=
  if !sheetProtected then false else cellLockedAttr.getD true

theorem unprotected_sheet_never_locked (attr : Option Bool) :
    isCellLocked false attr = false := rfl

theorem protected_default_is_locked :
    isCellLocked true none = true := rfl

def isOdfCellProtected (sheetProtected : Bool) (protectToken : String) : Bool :=
  sheetProtected &&
    (protectToken == "protected" || protectToken == "formula-hidden" || protectToken == "hidden-and-protected")

theorem odf_unprotected_sheet_never_locked (tok : String) :
    isOdfCellProtected false tok = false := rfl

def validateRangeBounds (op : String) (val lo hi : Int) : Bool :=
  if op == "between" then (lo ≤ val && val ≤ hi)
  else if op == "notBetween" then !(lo ≤ val && val ≤ hi)
  else if op == "equal" then (val == lo)
  else if op == "notEqual" then (val != lo)
  else if op == "lessThan" then (val < lo)
  else if op == "lessThanOrEqual" then (val ≤ lo)
  else if op == "greaterThan" then (val > lo)
  else if op == "greaterThanOrEqual" then (val ≥ lo)
  else false

theorem between_notBetween_complement (v lo hi : Int) :
    validateRangeBounds "notBetween" v lo hi = !validateRangeBounds "between" v lo hi := by
  simp [validateRangeBounds]

def resolveCommentAuthor (authors : List String) (authorId : Nat) : Option String :=
  authors[authorId]?

theorem resolveCommentAuthor_oob (authors : List String) (idx : Nat)
    (h : authors.length ≤ idx) :
    resolveCommentAuthor authors idx = none :=
  List.getElem?_eq_none h

def trimOuterQuotes (s : String) : String :=
  let s1 := if s.startsWith "\"" then (s.drop 1).toString else s
  if s1.endsWith "\"" then (s1.dropEnd 1).toString else s1

def parseListValidationItems (raw : String) : List String :=
  ((trimOuterQuotes raw).splitOn ",").map (·.trimAscii.toString)

end OfficeFormatFacts.SpreadsheetValidation
