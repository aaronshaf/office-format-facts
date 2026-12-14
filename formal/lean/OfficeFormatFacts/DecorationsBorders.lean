/-
  Run decorations, RGB/highlight colors, and eighth-point border clamping.
  Facts: facts/wml-decorations-borders.json, facts/odf-decorations-borders.json
-/
import OfficeFormatFacts.Units

namespace OfficeFormatFacts.DecorationsBorders

def clampBorderEighths (e : Nat) : Nat :=
  if e == 0 then 0 else max 2 (min 96 e)

theorem clampBorderEighths_bounds (e : Nat) (h : e > 0) :
    2 ≤ clampBorderEighths e ∧ clampBorderEighths e ≤ 96 := by
  have hne : e ≠ 0 := Nat.ne_of_gt h
  simp [clampBorderEighths, hne]
  omega

def isHexDigit (c : Char) : Bool :=
  ('0' ≤ c && c ≤ '9') || ('a' ≤ c && c ≤ 'f') || ('A' ≤ c && c ≤ 'F')

def upperHexChar (c : Char) : Char :=
  if 'a' ≤ c && c ≤ 'f' then Char.ofNat (c.toNat - 32) else c

def normalizeOoxmlColor (val : String) : Option String :=
  let cs := val.toList
  if val == "auto" then none
  else if cs.length == 6 && cs.all isHexDigit then
    some ("#" ++ String.mk (cs.map upperHexChar))
  else none

theorem auto_color_none : normalizeOoxmlColor "auto" = none := by decide
theorem valid_hex_normalized : normalizeOoxmlColor "a1b2c3" = some "#A1B2C3" := by native_decide
theorem invalid_hex_none : normalizeOoxmlColor "12345" = none := by native_decide

def highlightHex : String → Option String
  | "yellow"      => some "#FFFF00"
  | "green"       => some "#00FF00"
  | "cyan"        => some "#00FFFF"
  | "magenta"     => some "#FF00FF"
  | "blue"        => some "#0000FF"
  | "red"         => some "#FF0000"
  | "darkBlue"    => some "#000080"
  | "darkCyan"    => some "#008080"
  | "darkGreen"   => some "#008000"
  | "darkMagenta" => some "#800080"
  | "darkRed"     => some "#800000"
  | "darkYellow"  => some "#808000"
  | "darkGray"    => some "#808080"
  | "lightGray"   => some "#C0C0C0"
  | "black"       => some "#000000"
  | "white"       => some "#FFFFFF"
  | "none"        => none
  | _             => none

def resolveRunBg (highlight? shdFill? : Option String) : Option String :=
  match highlight?.bind highlightHex with
  | some c => some c
  | none => shdFill?.bind normalizeOoxmlColor

theorem highlight_overrides_shd (shdFill? : Option String) :
    resolveRunBg (some "yellow") shdFill? = some "#FFFF00" := rfl

def resolveBorderEdge (inherited? direct? : Option String) : Option String :=
  match direct? with
  | some "nil"  => none
  | some "none" => none
  | some v      => some v
  | none        => inherited?

theorem nil_overrides_inherited (inh : Option String) :
    resolveBorderEdge inh (some "nil") = none := rfl

def wmlVertAlignToOdf : String → Option String
  | "superscript" => some "super 58%"
  | "subscript"   => some "sub 58%"
  | "baseline"    => some "0% 100%"
  | _             => none

end OfficeFormatFacts.DecorationsBorders
