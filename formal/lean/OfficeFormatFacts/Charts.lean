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

end OfficeFormatFacts.Charts
