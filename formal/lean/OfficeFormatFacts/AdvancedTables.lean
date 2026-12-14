/-
  Advanced table layout rules: borders, row heights, repeating headers, conditional look bands.
  Facts: facts/wml-tables-advanced.json, facts/odf-tables-advanced.json
-/
namespace OfficeFormatFacts.AdvancedTables

def resolveEdgeBorder (cellBorder insideOrOuterBorder : Option String) : Option String :=
  match cellBorder with
  | some "nil" => none
  | some b => some b
  | none => insideOrOuterBorder

theorem nil_clears_inherited (tblBdr : Option String) :
    resolveEdgeBorder (some "nil") tblBdr = none := rfl

theorem direct_cell_border_wins (b : String) (h : b ≠ "nil") (tblBdr : Option String) :
    resolveEdgeBorder (some b) tblBdr = some b := by
  simp [resolveEdgeBorder, h]

def resolveRowHeight (hRule : String) (specTwips contentTwips : Nat) : Nat :=
  match hRule with
  | "exact" => specTwips
  | "atLeast" => specTwips.max contentTwips
  | _ => contentTwips

theorem exact_ignores_content (s c : Nat) :
    resolveRowHeight "exact" s c = s := rfl

theorem atLeast_ge_spec (s c : Nat) :
    resolveRowHeight "atLeast" s c ≥ s := by
  unfold resolveRowHeight
  exact Nat.le_max_left s c

theorem atLeast_ge_content (s c : Nat) :
    resolveRowHeight "atLeast" s c ≥ c := by
  unfold resolveRowHeight
  exact Nat.le_max_right s c

def leadingHeaderCount : List Bool → Nat
  | [] => 0
  | false :: _ => 0
  | true :: rest => 1 + leadingHeaderCount rest

theorem leadingHeaderCount_le_len (xs : List Bool) :
    leadingHeaderCount xs ≤ xs.length := by
  induction xs with
  | nil => simp [leadingHeaderCount]
  | cons x xs ih =>
    cases x <;> simp [leadingHeaderCount]
    omega

def resolveLookBandPriority
    (hasDirect hasFirstRow hasLastRow hasFirstCol hasLastCol hasBand : Bool) : String :=
  if hasDirect then "direct"
  else if hasFirstRow then "firstRow"
  else if hasLastRow then "lastRow"
  else if hasFirstCol then "firstColumn"
  else if hasLastCol then "lastColumn"
  else if hasBand then "band"
  else "table"

theorem direct_beats_all_bands (fr lr fc lc b : Bool) :
    resolveLookBandPriority true fr lr fc lc b = "direct" := rfl

/-- ECMA-376 `ST_TblLayoutType` values on `w:tblLayout/@w:type`. -/
def isValidTblLayout (m : String) : Bool :=
  ["fixed", "autofit"].contains m

theorem tblLayout_fixed_valid : isValidTblLayout "fixed" = true := by native_decide

/-- Cell margin cascade: `w:tcMar` overrides `w:tblCellMar`, else fallback default (e.g. 108 twips). -/
def effectiveCellMarginTwips (cell? tbl? : Option Nat) (defaultTwips : Nat) : Nat :=
  (cell? <|> tbl?).getD defaultTwips

theorem cellMargin_direct_wins (c : Nat) (t : Option Nat) (d : Nat) :
    effectiveCellMarginTwips (some c) t d = c := rfl

/-- `w:cantSplit` defaults to `false` when omitted on `w:trPr`. -/
def effectiveCantSplit : Option Bool → Bool
  | none => false
  | some b => b

end OfficeFormatFacts.AdvancedTables
