/-
  Table grid helpers for viewers (CC0). Facts: facts/wml-tables.json, facts/odf-tables.json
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

end OfficeFormatFacts.Tables