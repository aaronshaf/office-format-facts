/-
  DrawingML & ODF connectors, stroke width defaults/caps, preset dashes,
  arrowhead markers, and endpoint shape ID references.
  Facts: facts/dml-connectors-lines.json, facts/odf-draw-connectors-lines.json
-/
namespace OfficeFormatFacts.ConnectorsLines

def DEFAULT_LINE_WIDTH_EMU : Nat := 9525
def MAX_LINE_WIDTH_EMU : Nat := 20116800
def PRESET_DASH_COUNT : Nat := 11
def ARROW_TYPE_COUNT : Nat := 6
def CONNECTOR_ROUTE_COUNT : Nat := 4

def resolveLineWidthEmu (w? : Option Nat) : Nat :=
  min (w?.getD DEFAULT_LINE_WIDTH_EMU) MAX_LINE_WIDTH_EMU

theorem line_width_omitted_default :
    resolveLineWidthEmu none = DEFAULT_LINE_WIDTH_EMU := by decide

theorem line_width_le_max (w? : Option Nat) :
    resolveLineWidthEmu w? ≤ MAX_LINE_WIDTH_EMU := by
  unfold resolveLineWidthEmu
  exact Nat.min_le_right _ _

def ooxmlCapToSvg : String → Option String
  | "flat" => some "butt"
  | "rnd"  => some "round"
  | "sq"   => some "square"
  | _      => none

def svgCapToOoxml : String → Option String
  | "butt"   => some "flat"
  | "round"  => some "rnd"
  | "square" => some "sq"
  | _        => none

theorem cap_roundtrip (s o : String) (h : ooxmlCapToSvg s = some o) :
    svgCapToOoxml o = some s := by
  unfold ooxmlCapToSvg at h
  split at h <;> cases h <;> rfl

def ooxmlConnectorToOdf : String → Option String
  | "straightConnector1" => some "line"
  | "bentConnector3"     => some "standard"
  | "curvedConnector3"   => some "curve"
  | "line"               => some "lines"
  | _                    => none

def odfConnectorToOoxml : String → Option String
  | "line"     => some "straightConnector1"
  | "standard" => some "bentConnector3"
  | "curve"    => some "curvedConnector3"
  | "lines"    => some "line"
  | _          => none

theorem connector_roundtrip (s o : String) (h : ooxmlConnectorToOdf s = some o) :
    odfConnectorToOoxml o = some s := by
  unfold ooxmlConnectorToOdf at h
  split at h <;> cases h <;> rfl

def hasArrowMarker : Option String → Bool
  | some "triangle" | some "stealth" | some "diamond" | some "oval" | some "arrow" => true
  | _ => false

theorem arrow_none_false : hasArrowMarker (some "none") = false := rfl

def endpointValid (shapeIds : List Nat) (ref? : Option Nat) : Bool :=
  match ref? with
  | none => true
  | some id => shapeIds.contains id

def connectorEndpointsValid (shapeIds : List Nat) (startId? endId? : Option Nat) : Bool :=
  endpointValid shapeIds startId? && endpointValid shapeIds endId?

theorem connector_unbound_valid (shapeIds : List Nat) :
    connectorEndpointsValid shapeIds none none = true := rfl

end OfficeFormatFacts.ConnectorsLines
