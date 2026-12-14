/-
  Spreadsheet structured tables, filter row visibility, CF priority halting, and print setup.
  Facts: facts/sml-tables-filters-print.json, facts/odf-spreadsheet-tables-filters.json
-/
namespace OfficeFormatFacts.SpreadsheetTablesFilters

def MIN_PRINT_SCALE : Nat := 10
def MAX_PRINT_SCALE : Nat := 400

def isRowVisible (odfVis : Option String) (ooxmlHidden : Bool) : Bool :=
  if ooxmlHidden then false
  else match odfVis with
    | some "filter" => false
    | some "collapse" => false
    | _ => true

def countVisibleRows : List (Option String × Bool) → Nat
  | [] => 0
  | (vis, hid) :: rest =>
    (if isRowVisible vis hid then 1 else 0) + countVisibleRows rest

theorem countVisibleRows_le (rows : List (Option String × Bool)) :
    countVisibleRows rows ≤ rows.length := by
  induction rows with
  | nil => simp [countVisibleRows]
  | cons r rest ih =>
    rcases r with ⟨vis, hid⟩
    simp only [countVisibleRows, List.length_cons]
    split <;> omega

structure CfRule where
  priority : Nat
  stopIfTrue : Bool
  styleTag : String
  matched : Bool
  deriving Repr, DecidableEq

/-- Evaluate priority-ordered conditional formatting rules, stopping after a matching stopIfTrue rule. -/
def evalCfRuleChain : List CfRule → List String
  | [] => []
  | r :: rest =>
    if !r.matched then
      evalCfRuleChain rest
    else if r.stopIfTrue then
      [r.styleTag]
    else
      r.styleTag :: evalCfRuleChain rest

theorem stopIfTrue_halts_tail (p : Nat) (tag : String) (tail : List CfRule) :
    evalCfRuleChain ({ priority := p, stopIfTrue := true, styleTag := tag, matched := true } :: tail) =
      [tag] := rfl

def tableDataRowCount (totalRows headerRows totalsRows : Nat) (totalsShown : Bool) : Nat :=
  let activeTotals := if totalsShown then totalsRows else 0
  totalRows - (headerRows + activeTotals)

theorem tableDataRowCount_le_total (totalRows headerRows totalsRows : Nat) (totalsShown : Bool) :
    tableDataRowCount totalRows headerRows totalsRows totalsShown ≤ totalRows := by
  simp only [tableDataRowCount]
  split <;> omega

def effectivePrintScale (fitToPage : Bool) (rawScale fitScalePct : Nat) : Nat :=
  let chosen := if fitToPage then fitScalePct else rawScale
  if chosen < MIN_PRINT_SCALE then MIN_PRINT_SCALE
  else if chosen > MAX_PRINT_SCALE then MAX_PRINT_SCALE
  else chosen

theorem effectivePrintScale_bounds (fitToPage : Bool) (rawScale fitScalePct : Nat) :
    MIN_PRINT_SCALE ≤ effectivePrintScale fitToPage rawScale fitScalePct ∧
      effectivePrintScale fitToPage rawScale fitScalePct ≤ MAX_PRINT_SCALE := by
  unfold effectivePrintScale MIN_PRINT_SCALE MAX_PRINT_SCALE
  dsimp only
  generalize (if fitToPage then fitScalePct else rawScale) = chosen
  by_cases h1 : chosen < 10
  · simp [h1]
  · by_cases h2 : chosen > 400
    · simp [h1, h2]
    · simp [h1, h2]; omega

end OfficeFormatFacts.SpreadsheetTablesFilters
