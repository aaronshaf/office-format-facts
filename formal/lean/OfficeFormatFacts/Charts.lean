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

/-- ECMA-376 Part 1 §21.2.2.75 `c:gapWidth` & §21.2.2.131 `c:overlap`:
    total bar-width units in one category slot:
    `U = S * 100 - (S - 1) * overlapPct + gapWidthPct` (where `100` = one bar width). -/
def barClusterTotalUnits (seriesCount gapWidthPct : Nat) (overlapPct : Int) : Int :=
  if seriesCount == 0 then Int.ofNat gapWidthPct
  else Int.ofNat seriesCount * 100 - Int.ofNat (seriesCount - 1) * overlapPct + Int.ofNat gapWidthPct

theorem single_series_bar_units (gap : Nat) (ov : Int) :
    barClusterTotalUnits 1 gap ov = 100 + Int.ofNat gap := by
  unfold barClusterTotalUnits
  simp

/-- ECMA-376 Part 1 §21.2.2.160 `c:roundedCorners`: omitted or `false` uses sharp 90-degree corners (`rx = 0`). -/
def chartRoundedCornersEnabled (val? : Option Bool) : Bool :=
  val?.getD false

theorem roundedCorners_default_false :
    chartRoundedCornersEnabled none = false := rfl

/-- ECMA-376 Part 1 §21.2.2.71 `c:formatCode` & §21.2.2.121 `c:numFmt`:
    category-axis cached values format through `cacheFormatCode`, overridden by `axisFormatCode?`
    when `sourceLinked` is `false`. -/
def resolveChartAxisFormatCode
    (cacheFormatCode : String) (axisFormatCode? : Option String) (sourceLinked : Bool) : String :=
  if !sourceLinked then axisFormatCode?.getD cacheFormatCode
  else cacheFormatCode

theorem axis_numFmt_overrides_when_unlinked (cache axis : String) :
    resolveChartAxisFormatCode cache (some axis) false = axis := rfl

theorem axis_numFmt_keeps_cache_when_linked (cache axis : String) :
    resolveChartAxisFormatCode cache (some axis) true = cache := rfl

/-- ECMA-376 Part 1 §18.8.31 `numFmts`:
    `m` / `mm` in number format codes denotes minutes when immediately following `h` or preceding `s`,
    and months otherwise. -/
def isFormatMMinutes (followsH precedesS : Bool) : Bool :=
  followsH || precedesS

theorem format_m_after_h_is_minutes (s : Bool) :
    isFormatMMinutes true s = true := rfl

theorem format_m_standalone_is_months :
    isFormatMMinutes false false = false := rfl

/-- ECMA-376 Part 1 §21.2.2.97 / §21.2.2.226: all-positive line chart value axes with omitted
    `c:scaling/c:min` anchor at `0` unless the data span `(dataMax - dataMin)` is strictly less
    than `1/6` of `dataMax`. -/
def lineAxisAnchorsAtZero (dataMin dataMax : Int) : Bool :=
  if dataMin > 0 && dataMax >= dataMin then
    6 * (dataMax - dataMin) >= dataMax
  else
    false

theorem line_axis_wide_span_zero : lineAxisAnchorsAtZero 20 100 = true := rfl
theorem line_axis_narrow_span_nonzero : lineAxisAnchorsAtZero 95 100 = false := rfl

/-- MS-ODRAWXML §2.19 ChartEx (`cx:chartSpace`) supported `cx:series/@layoutId` values. -/
def isValidChartExLayoutId (layoutId : String) : Bool :=
  ["boxWhisker", "waterfall", "funnel", "treemap", "sunburst", "histogram", "paretoLine", "regionMap"].contains layoutId

theorem chartex_waterfall_valid : isValidChartExLayoutId "waterfall" = true := by native_decide

/-- ECMA-376 Part 1 §21.2.2.106 / §21.2.2.208: `c:marker/c:symbol/@val="none"` suppresses
    both plotted point markers and legend marker glyphs. -/
def lineSeriesPaintsMarker (symbol? : Option String) : Bool :=
  symbol? != some "none"

theorem line_marker_none_suppressed : lineSeriesPaintsMarker (some "none") = false := rfl

end OfficeFormatFacts.Charts
