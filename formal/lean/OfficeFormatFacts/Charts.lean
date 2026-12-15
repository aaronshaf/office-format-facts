/-
  Chart series cache resolution, axis reverse orientation, and pie slice angle conversion.
  Facts: facts/dml-charts.json, facts/odf-charts.json
-/
namespace OfficeFormatFacts.Charts

def resolveSeriesValue (cachedVal : Option String) (isLit : Bool) (litVal : Option String) : Option String :=
  if isLit then litVal.orElse (fun _ => cachedVal)
  else cachedVal.orElse (fun _ => litVal)

theorem chart_cached_used_when_ref (s : String) (lit : Option String) :
    resolveSeriesValue (some s) false lit = some s := rfl

theorem chart_lit_used_when_lit (cached : Option String) (s : String) :
    resolveSeriesValue cached true (some s) = some s := rfl

def ooxmlOrientFromReverse (rev : Bool) : String :=
  if rev then "maxMin" else "minMax"

def reverseFromOoxmlOrient (orient : String) : Bool :=
  orient == "maxMin"

theorem orient_roundtrip_bool (rev : Bool) :
    reverseFromOoxmlOrient (ooxmlOrientFromReverse rev) = rev := by
  cases rev <;> decide

def flipAxisOrientation (orient : String) : String :=
  if orient == "maxMin" then "minMax" else "maxMin"

theorem flipAxis_minMax_involution :
    flipAxisOrientation (flipAxisOrientation "minMax") = "minMax" := rfl

theorem flipAxis_maxMin_involution :
    flipAxisOrientation (flipAxisOrientation "maxMin") = "maxMin" := rfl

def normPieDeg (deg : Int) : Nat :=
  Int.toNat (deg % 360)

theorem normPieDeg_lt (deg : Int) :
    normPieDeg deg < 360 := by
  unfold normPieDeg
  have hhi : deg % 360 < 360 := Int.emod_lt_of_pos deg (by decide)
  have hlo : 0 ≤ deg % 360 := Int.emod_nonneg deg (by decide)
  omega

def cw12ToCcw3 (deg : Int) : Nat :=
  Int.toNat ((90 - deg) % 360)

theorem cw12_ccw3_zero : cw12ToCcw3 0 = 90 := by decide

theorem cw12_ccw3_roundtrip (deg : Nat) (h : deg < 360) :
    cw12ToCcw3 (cw12ToCcw3 (deg : Int) : Int) = deg := by
  unfold cw12ToCcw3
  omega

def ooxmlDispBlanksToOdf (mode : String) : String :=
  if mode == "gap" then "leave-gap"
  else if mode == "span" then "ignore"
  else "use-zero"

def odfEmptyCellsToOoxml (mode : String) : String :=
  if mode == "leave-gap" then "gap"
  else if mode == "ignore" then "span"
  else if mode == "use-zero" then "zero"
  else "gap"

theorem blanks_roundtrip_gap : odfEmptyCellsToOoxml (ooxmlDispBlanksToOdf "gap") = "gap" := rfl
theorem blanks_roundtrip_span : odfEmptyCellsToOoxml (ooxmlDispBlanksToOdf "span") = "span" := rfl
theorem blanks_roundtrip_zero : odfEmptyCellsToOoxml (ooxmlDispBlanksToOdf "zero") = "zero" := rfl

def isValidLogBase (base : Nat) : Bool :=
  2 ≤ base && base ≤ 1000

theorem logBase_10_valid : isValidLogBase 10 = true := rfl
theorem logBase_1_invalid : isValidLogBase 1 = false := rfl
theorem logBase_1001_invalid : isValidLogBase 1001 = false := rfl

/-- ECMA-376 Part 1 §21.2.2.7 `c:autoTitleDeleted` & §21.2.2.210 `c:title`:
    when `autoTitleDeleted` is false and `c:title` lacks `c:tx`, synthesize
    `series[0].name` for a single-series chart or `"Chart Title"` for multi-series charts. -/
def resolveChartAutoTitle
    (autoTitleDeleted hasExplicitTx : Bool) (seriesCount : Nat) (firstSeriesName? : Option String) : Option String :=
  if autoTitleDeleted || hasExplicitTx then none
  else if seriesCount == 1 then firstSeriesName?.orElse (fun _ => some "Chart Title")
  else if seriesCount > 1 then some "Chart Title"
  else none

theorem autoTitleDeleted_suppresses_title (tx : Bool) (n : Nat) (nm : Option String) :
    resolveChartAutoTitle true tx n nm = none := rfl

end OfficeFormatFacts.Charts
