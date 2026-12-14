/-
  Measurement units for office viewers (CC0). Facts: facts/units-measures.json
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

def EMU_PER_POINT : Nat := 36000
def emuToPointsFloor (emu : Nat) : Nat := emu / EMU_PER_POINT
def pointsToEmu (pt : Nat) : Nat := pt * EMU_PER_POINT

theorem emu_points_roundtrip (pt : Nat) :
    emuToPointsFloor (pointsToEmu pt) = pt := by
  simp only [emuToPointsFloor, pointsToEmu, EMU_PER_POINT]; omega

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

end OfficeFormatFacts.Units