/-
  Table grid helpers for viewers. Facts: facts/wml-tables.json, facts/odf-tables.json
-/
namespace OfficeFormatFacts.Tables

def gridSpanCols (span : Nat) : Nat := span.max 1

def rowColumnSlots (spans : List Nat) : Nat :=
  spans.foldl (fun acc s => acc + gridSpanCols s) 0

inductive VMerge | restart | continue
deriving DecidableEq, Repr

def cellVisible (m : VMerge) : Bool :=
  match m with | .restart => true | .continue => false

def vMergeFromAttr : Option String → VMerge
  | none => .continue
  | some "continue" => .continue
  | some "restart" => .restart
  | some _ => .continue

theorem vMerge_omitted_is_continue : vMergeFromAttr none = .continue := rfl

structure TableCell where
  gridSpan : Nat := 1
  vMerge   : VMerge := .restart
deriving DecidableEq, Repr

def occupiedColumns (cells : List TableCell) : Nat :=
  rowColumnSlots (cells.map fun c => gridSpanCols c.gridSpan)

theorem gridSpan_one (n : Nat) : gridSpanCols n ≥ 1 := by
  unfold gridSpanCols
  exact Nat.le_max_right n 1

def odfColumnsSpanned (n : Nat) : Nat := n.max 1

/-- Total row slots including `w:gridBefore` and `w:gridAfter` phantom columns. -/
def effectiveRowSlots (gridBefore : Nat) (spans : List Nat) (gridAfter : Nat) : Nat :=
  gridBefore + rowColumnSlots spans + gridAfter

theorem effectiveRowSlots_ge_before_after (b a : Nat) (spans : List Nat) :
    effectiveRowSlots b spans a ≥ b + a := by
  unfold effectiveRowSlots
  omega

/-- Convert `w:tblW` `type="pct"` (fiftieths of a percent; 5000 = 100%) to basis points (10000 = 100%). -/
def tblWidthPctToBps (pctFiftieths : Nat) : Nat := pctFiftieths * 2

theorem tblWidthPct_full : tblWidthPctToBps 5000 = 10000 := rfl

/-- ODF `table:covered-table-cell` marks a spanned slot that must not paint its own box. -/
def odfCoveredCellHidden (isCovered : Bool) : Bool := isCovered

end OfficeFormatFacts.Tables