/-
  Measurement units for office viewers. Facts: facts/units-measures.json
-/
namespace OfficeFormatFacts.Units

/-- Half-points: storage is Nat; points = floor(hp/2) only exact when hp is even. -/
def halfPointsToPointsFloor (hp : Nat) : Nat := hp / 2
def pointsToHalfPoints (pt : Nat) : Nat := pt * 2

theorem halfPoints_roundtrip (pt : Nat) :
    halfPointsToPointsFloor (pointsToHalfPoints pt) = pt := by
  unfold halfPointsToPointsFloor pointsToHalfPoints; omega

def TWIPS_PER_POINT : Nat := 20
def twipsToPointsFloor (t : Nat) : Nat := t / TWIPS_PER_POINT
def pointsToTwips (pt : Nat) : Nat := pt * TWIPS_PER_POINT

theorem twips_points_roundtrip (pt : Nat) :
    twipsToPointsFloor (pointsToTwips pt) = pt := by
  unfold twipsToPointsFloor pointsToTwips TWIPS_PER_POINT; omega

def EMU_PER_INCH : Nat := 914400
def EMU_PER_POINT : Nat := 12700
def emuToPointsFloor (emu : Nat) : Nat := emu / EMU_PER_POINT
def pointsToEmu (pt : Nat) : Nat := pt * EMU_PER_POINT

theorem emu_points_roundtrip (pt : Nat) :
    emuToPointsFloor (pointsToEmu pt) = pt := by
  simp only [emuToPointsFloor, pointsToEmu, EMU_PER_POINT]; omega

/-- 72 points per inch ties the point and inch definitions together. -/
theorem emu_per_inch_is_72_points : EMU_PER_POINT * 72 = EMU_PER_INCH := by decide

/-- One twip is 1/20 point, so EMU per twip is exact. -/
theorem emu_per_twip : EMU_PER_POINT = TWIPS_PER_POINT * 635 := by decide

def EIGHTHS_PER_POINT : Nat := 8
def eighthsToPointsFloor (e : Nat) : Nat := e / EIGHTHS_PER_POINT
def pointsToEighths (pt : Nat) : Nat := pt * EIGHTHS_PER_POINT

theorem eighths_points_roundtrip (pt : Nat) :
    eighthsToPointsFloor (pointsToEighths pt) = pt := by
  unfold eighthsToPointsFloor pointsToEighths EIGHTHS_PER_POINT; omega

def eighthsPtToDecimalStr (e : Nat) : String :=
  let whole := e / EIGHTHS_PER_POINT
  let rem := e % EIGHTHS_PER_POINT
  if rem == 0 then toString whole
  else
    let thousandths := rem * 125
    let frac :=
      if thousandths % 100 == 0 then toString (thousandths / 100)
      else if thousandths % 10 == 0 then
        let h := thousandths / 10
        (if h < 10 then "0" else "") ++ toString h
      else
        (if thousandths < 100 then (if thousandths < 10 then "00" else "0") else "") ++ toString thousandths
    toString whole ++ "." ++ frac

theorem eighths_decimal_8 : eighthsPtToDecimalStr 8 = "1" := rfl
theorem eighths_decimal_12 : eighthsPtToDecimalStr 12 = "1.5" := rfl
theorem eighths_decimal_2 : eighthsPtToDecimalStr 2 = "0.25" := rfl
theorem eighths_decimal_1 : eighthsPtToDecimalStr 1 = "0.125" := rfl

def ooxmlPercentTenths (val : Nat) : Nat := val / 1000
def percentToOoxmlVal (pct : Nat) : Nat := pct * 1000

theorem ooxml_percent_roundtrip (pct : Nat) :
    ooxmlPercentTenths (percentToOoxmlVal pct) = pct := by
  simp only [ooxmlPercentTenths, percentToOoxmlVal]; omega

def parseOnOff : String → Option Bool
  | "true" => some true | "1" => some true | "on" => some true
  | "false" => some false | "0" => some false | "off" => some false
  | _ => none

example : parseOnOff "on" = some true := by rfl
example : parseOnOff "off" = some false := by rfl

/-- Decimal string for half-points (at most one fractional digit). -/
def halfPointsToDecimalStr (hp : Nat) : String :=
  let whole := hp / 2
  if hp % 2 == 0 then toString whole else toString whole ++ ".5"

example : halfPointsToDecimalStr 21 = "10.5" := by native_decide
example : halfPointsToDecimalStr 24 = "12" := by native_decide
theorem halfPoints_decimal_21 : halfPointsToDecimalStr 21 = "10.5" := rfl
theorem halfPoints_decimal_24 : halfPointsToDecimalStr 24 = "12" := rfl

/-- Decimal string for twips (≤2 fractional digits, trailing zeros trimmed). -/
def twipsToDecimalStr (t : Nat) : String :=
  let whole := t / TWIPS_PER_POINT
  let rem := t % TWIPS_PER_POINT
  if rem == 0 then toString whole
  else
    let hundredths := rem * 5
    let frac :=
      if hundredths % 10 == 0 then toString (hundredths / 10)
      else toString (hundredths / 10) ++ toString (hundredths % 10)
    toString whole ++ "." ++ frac

example : twipsToDecimalStr 240 = "12" := by native_decide
example : twipsToDecimalStr 30 = "1.5" := by native_decide
example : twipsToDecimalStr 15 = "0.75" := by native_decide
theorem twips_decimal_240 : twipsToDecimalStr 240 = "12" := rfl
theorem twips_decimal_30 : twipsToDecimalStr 30 = "1.5" := rfl

def DML_ANGLE_PER_DEG : Nat := 60000
def dmlAngleToDegFloor (a : Nat) : Nat := a / DML_ANGLE_PER_DEG

theorem dml_angle_quarter_turn : dmlAngleToDegFloor 5400000 = 90 := rfl
theorem dml_angle_full_turn : dmlAngleToDegFloor 21600000 = 360 := rfl

def dmlFixedPctToPctFloor (v : Nat) : Nat := (v.min 100000) / 1000

theorem dml_fixed_pct_half : dmlFixedPctToPctFloor 50000 = 50 := rfl
theorem dml_fixed_pct_full : dmlFixedPctToPctFloor 100000 = 100 := rfl

def wmlTblWidthResolve (widthType : String) (w : Nat) : String × String :=
  if widthType == "pct" then ("percent", toString (w / 50))
  else if widthType == "dxa" then ("points", twipsToDecimalStr w)
  else if widthType == "nil" then ("points", "0")
  else ("auto", "0")

theorem wml_tbl_width_pct_5000 : wmlTblWidthResolve "pct" 5000 = ("percent", "100") := rfl
theorem wml_tbl_width_dxa_240 : wmlTblWidthResolve "dxa" 240 = ("points", "12") := rfl

def odfStarSharePct (weight totalWeight : Nat) : Nat :=
  if totalWeight == 0 then 0 else (weight * 100) / totalWeight

theorem odf_star_equal_split : odfStarSharePct 1 4 = 25 := rfl
theorem odf_star_3_of_4 : odfStarSharePct 3 4 = 75 := rfl

end OfficeFormatFacts.Units