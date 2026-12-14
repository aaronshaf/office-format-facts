/-
  Per-character script slot routing and font theme/literal precedence.
  Facts: facts/wml-fonts-scripts.json, facts/odf-fonts-scripts.json
-/
namespace OfficeFormatFacts.FontsScripts

inductive ScriptSlot | ascii | hAnsi | eastAsia | cs
deriving DecidableEq, Repr

def scriptSlotName : ScriptSlot → String
  | .ascii    => "ascii"
  | .hAnsi    => "hAnsi"
  | .eastAsia => "eastAsia"
  | .cs       => "cs"

def classifyCodePoint (cp : Nat) : ScriptSlot :=
  if cp ≤ 0x007F then .ascii
  else if (0x0590 ≤ cp && cp ≤ 0x077F) || (0x0900 ≤ cp && cp ≤ 0x0D7F) then .cs
  else if (0x3000 ≤ cp && cp ≤ 0x9FFF) || (0xAC00 ≤ cp && cp ≤ 0xD7AF) || (0xF900 ≤ cp && cp ≤ 0xFAFF) then .eastAsia
  else .hAnsi

def resolveFontSlot (themeFont? literalFont? fallbackFont? : Option String) : Option String :=
  themeFont? <|> literalFont? <|> fallbackFont?

def wmlFamilyToOdfGeneric : String → Option String
  | "roman"      => some "roman"
  | "swiss"      => some "swiss"
  | "modern"     => some "modern"
  | "script"     => some "script"
  | "decorative" => some "decorative"
  | "auto"       => some "system"
  | _            => none

theorem ascii_below_128 (cp : Nat) (h : cp ≤ 127) :
    classifyCodePoint cp = .ascii := by
  simp [classifyCodePoint, h]

theorem theme_beats_literal (tf lf fb : String) :
    resolveFontSlot (some tf) (some lf) (some fb) = some tf := rfl

theorem missing_theme_uses_literal (lf : String) (fb : Option String) :
    resolveFontSlot none (some lf) fb = some lf := rfl

/-- ECMA-376 `ST_Pitch` values on `w:font/w:pitch/@w:val`. -/
def isValidFontPitch (p : String) : Bool :=
  ["fixed", "variable", "default"].contains p

theorem pitch_fixed_valid : isValidFontPitch "fixed" = true := by native_decide

/-- `w:rFonts/@w:hint` disambiguates ambiguous/neutral characters (`eastAsia` or `cs`). -/
def resolveHintScriptSlot (isAmbiguous : Bool) (hint fallback : String) : String :=
  if isAmbiguous && (hint == "eastAsia" || hint == "cs") then hint else fallback

/-- ODF `style:text-properties` attribute suffix for script families. -/
def odfScriptAttrSuffix : String → String
  | "eastAsia" => "-asian"
  | "cs"       => "-complex"
  | _          => ""

theorem odf_cs_suffix : odfScriptAttrSuffix "cs" = "-complex" := rfl

end OfficeFormatFacts.FontsScripts
