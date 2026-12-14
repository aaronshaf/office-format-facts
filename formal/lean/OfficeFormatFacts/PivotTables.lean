/-
  Spreadsheet PivotTable axes, subtotal normalization, grand total defaults, and -2 field sentinel.
  Facts: facts/sml-pivottables.json, facts/odf-datapilot.json
-/
namespace OfficeFormatFacts.PivotTables

def PIVOT_SUBTOTAL_COUNT : Nat := 11
def PIVOT_VALUES_FIELD_INDEX : Int := -2

def resolveSubtotal (raw? : Option String) : String :=
  raw?.getD "sum"

theorem omitted_subtotal_is_sum :
    resolveSubtotal none = "sum" := rfl

def ooxmlAxisToOdf : String → Option String
  | "axisRow"    => some "row"
  | "axisCol"    => some "column"
  | "axisPage"   => some "page"
  | "axisValues" => some "data"
  | _            => none

def odfOrientationToOxml : String → Option String
  | "row"    => some "axisRow"
  | "column" => some "axisCol"
  | "page"   => some "axisPage"
  | "data"   => some "axisValues"
  | _        => none

theorem axis_roundtrip (s o : String) (h : ooxmlAxisToOdf s = some o) :
    odfOrientationToOxml o = some s := by
  unfold ooxmlAxisToOdf at h
  split at h <;> cases h <;> rfl

def ooxmlSubtotalToOdf : String → Option String
  | "average"   => some "average"
  | "count"     => some "count"
  | "countNums" => some "countnums"
  | "max"       => some "max"
  | "min"       => some "min"
  | "product"   => some "product"
  | "stdDev"    => some "stdev"
  | "stdDevp"   => some "stdevp"
  | "sum"       => some "sum"
  | "var"       => some "var"
  | "varp"      => some "varp"
  | _           => none

def grandTotalMode (rowGrand? colGrand? : Option Bool) : String :=
  match rowGrand?.getD true, colGrand?.getD true with
  | true, true   => "both"
  | true, false  => "row"
  | false, true  => "column"
  | false, false => "none"

def decodeGrandTotalMode : String → Bool × Bool
  | "both"   => (true, true)
  | "row"    => (true, false)
  | "column" => (false, true)
  | _        => (false, false)

theorem grandTotal_roundtrip (r c : Bool) :
    decodeGrandTotalMode (grandTotalMode (some r) (some c)) = (r, c) := by
  cases r <;> cases c <;> decide

theorem grandTotal_omitted_both :
    grandTotalMode none none = "both" := rfl

def resolvePivotFieldRef (fields : List String) (fldIdx : Int) : Option String :=
  if fldIdx == PIVOT_VALUES_FIELD_INDEX then some "Values"
  else if fldIdx < 0 then none
  else fields[fldIdx.toNat]?

theorem pivotField_values_sentinel (fields : List String) :
    resolvePivotFieldRef fields (-2) = some "Values" := rfl

theorem pivotField_neg_one_none (fields : List String) :
    resolvePivotFieldRef fields (-1) = none := rfl

end OfficeFormatFacts.PivotTables
