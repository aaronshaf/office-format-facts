/-
  Per-character script slot routing and font theme/literal precedence.
  Facts: facts/wml-fonts-scripts.json, facts/odf-fonts-scripts.json
-/
import OfficeFormatFacts.KernelStrings

namespace OfficeFormatFacts.FontsScripts

open OfficeFormatFacts.KernelStrings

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

theorem pitch_fixed_valid : isValidFontPitch "fixed" = true := by decide

/-- `w:rFonts/@w:hint` disambiguates ambiguous/neutral characters (`eastAsia` or `cs`). -/
def resolveHintScriptSlot (isAmbiguous : Bool) (hint fallback : String) : String :=
  if isAmbiguous && (hint == "eastAsia" || hint == "cs") then hint else fallback

/-- ODF `style:text-properties` attribute suffix for script families. -/
def odfScriptAttrSuffix : String → String
  | "eastAsia" => "-asian"
  | "cs"       => "-complex"
  | _          => ""

theorem odf_cs_suffix : odfScriptAttrSuffix "cs" = "-complex" := rfl

/-- Resolve DrawingML `a:latin`/`a:ea`/`a:cs/@typeface` theme tokens (`+mj-*`/`+mn-*`). -/
def resolveDmlThemeToken (typeface majorLt minorLt majorEa minorEa majorCs minorCs : String) : String :=
  match typeface with
  | "+mj-lt" => majorLt
  | "+mn-lt" => minorLt
  | "+mj-ea" => majorEa
  | "+mn-ea" => minorEa
  | "+mj-cs" => majorCs
  | "+mn-cs" => minorCs
  | lit      => lit

theorem dmlTheme_mj_lt (a b c d e f : String) :
    resolveDmlThemeToken "+mj-lt" a b c d e f = a := rfl

theorem dmlTheme_literal (a b c d e f : String) :
    resolveDmlThemeToken "Georgia" a b c d e f = "Georgia" := rfl

/-- `w:rFonts` per-slot cascade merge: a closer literal clears an inherited theme binding
    unless the closer element also supplies a theme binding. -/
def mergeWmlFontSlot
    (childTheme? childLit? parentTheme? parentLit? : Option String) : Option String × Option String :=
  match childTheme?, childLit? with
  | some ct, _       => (some ct, childLit? <|> parentLit?)
  | none,    some cl => (none, some cl)
  | none,    none    => (parentTheme?, parentLit?)

theorem literal_clears_inherited_theme (cl pt pl : String) :
    mergeWmlFontSlot none (some cl) (some pt) (some pl) = (none, some cl) := rfl

/-- ODTTF GUID XOR header byte-index mapping: bytes 0..15 and 16..31 XOR with reversed 16-byte GUID;
    bytes >= 32 are unmodified (`none`). -/
def odttfXorKeyIndex (bytePos : Nat) : Option Nat :=
  if bytePos < 32 then some (15 - (bytePos % 16)) else none

theorem odttf_byte0_uses_key15 : odttfXorKeyIndex 0 = some 15 := rfl
theorem odttf_byte16_uses_key15 : odttfXorKeyIndex 16 = some 15 := rfl
theorem odttf_byte32_unmodified : odttfXorKeyIndex 32 = none := rfl

/-- OOXML `w:kern`: pairwise kerning activates when threshold > 0 and font size >= threshold (half-points). -/
def kerningEnabled (fontHalfPts kernMinHalfPts : Nat) : Bool :=
  kernMinHalfPts > 0 && fontHalfPts ≥ kernMinHalfPts

theorem kern_zero_disabled (sz : Nat) : kerningEnabled sz 0 = false := by
  simp [kerningEnabled]

/-- W3C EOT §2 / ECMA-376 §19.2.1.11 `.fntdata` `Flags` classification:
    `TTEMBED_TTCOMPRESSED` (`0x00000004`) is MTX-compressed (not raw SFNT);
    `TTEMBED_XORENCRYPTDATA` (`0x10000000`) XORs `FontData` with `0x50`;
    `TTEMBED_SUBSET` (`0x00000001`) is uncompressed subsetted SFNT (`"rawSfnt"`). -/
def classifyEotFlags (flags : Nat) : String :=
  if (flags &&& 0x00000004) != 0 then "mtxCompressed"
  else if (flags &&& 0x10000000) != 0 then "xor50"
  else "rawSfnt"

theorem eot_subset_is_raw_sfnt : classifyEotFlags 0x00000001 = "rawSfnt" := rfl
theorem eot_mtx_is_compressed : classifyEotFlags 0x00000004 = "mtxCompressed" := rfl
theorem eot_xor_is_xor50 : classifyEotFlags 0x10000000 = "xor50" := rfl

/-- ODF 1.4 §16.25 `svg:font-face-uri`: allow only relative local archive paths;
    reject `http:`, `https:`, `file:`, protocol-relative `//`, and `..` traversal. -/
def isSafeLocalFontUri (uri : String) : Bool :=
  !uri.isEmpty &&
  !startsWithK uri "http:" &&
  !startsWithK uri "https:" &&
  !startsWithK uri "file:" &&
  !startsWithK uri "//" &&
  !startsWithK uri "/" &&
  !(splitOnCharK '/' uri).contains ".."

theorem odf_font_uri_local_safe : isSafeLocalFontUri "Fonts/Foo.ttf" = true := by decide
theorem odf_font_uri_https_rejected : isSafeLocalFontUri "https://example.com/a.ttf" = false := by decide

end OfficeFormatFacts.FontsScripts
