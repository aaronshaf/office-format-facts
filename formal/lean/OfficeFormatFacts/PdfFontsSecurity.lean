/-
  PDF font character Unicode resolution, font subtypes, /P permission bitmask, and cipher selection.
  Facts: ISO 32000-1 / 32000-2 §9.6–9.10 (Fonts, ToUnicode), §7.6.3 (Standard Security Handler).
-/
import OfficeFormatFacts.KernelStrings

namespace OfficeFormatFacts.PdfFontsSecurity

open OfficeFormatFacts.KernelStrings

/-- Resolve a PDF character's Unicode mapping: `/ToUnicode` CMap takes precedence over `/Encoding`. -/
def resolvePdfCharUnicode (toUnicode? encoding? : Option String) : Option String :=
  toUnicode? <|> encoding?

theorem toUnicode_beats_encoding (u e : String) :
    resolvePdfCharUnicode (some u) (some e) = some u := rfl

theorem encoding_used_when_no_toUnicode (e : String) :
    resolvePdfCharUnicode none (some e) = some e := rfl

/-- Test a 1-based ISO 32000 `/P` permission bit (bits 3..12) in `pMask`. -/
def pdfPermAllows (pMask bitPos : Nat) : Bool :=
  ((pMask >>> (bitPos - 1)) &&& 1) == 1

theorem perm_bit3_print : pdfPermAllows 4 3 = true := rfl
theorem perm_bit3_denied : pdfPermAllows 0 3 = false := rfl

/-- Select the PDF Standard Security Handler cipher family from `/V` and `/R`. -/
def selectPdfCipher (v r : Nat) : String :=
  if v == 1 || v == 2 then "RC4"
  else if v == 4 then "AES-128-or-RC4"
  else if v == 5 && (r == 5 || r == 6) then "AES-256"
  else "unsupported"

theorem cipher_v1_rc4 (r : Nat) : selectPdfCipher 1 r = "RC4" := rfl
theorem cipher_v4_aes128_or_rc4 (r : Nat) : selectPdfCipher 4 r = "AES-128-or-RC4" := rfl
theorem cipher_v5_r6_aes256 : selectPdfCipher 5 6 = "AES-256" := rfl
theorem cipher_v5_r4_unsupported : selectPdfCipher 5 4 = "unsupported" := rfl

/-- Check whether `s` is a valid PDF font `/Subtype`. -/
def isValidPdfFontSubtype (s : String) : Bool :=
  ["Type0", "Type1", "MMType1", "Type3", "TrueType", "CIDFontType0", "CIDFontType2"].contains s

theorem fontSubtype_type0_valid : isValidPdfFontSubtype "Type0" = true := by decide
theorem fontSubtype_cid2_valid : isValidPdfFontSubtype "CIDFontType2" = true := by decide
theorem fontSubtype_invalid : isValidPdfFontSubtype "OpenType" = false := by decide

/-- ISO 32000-1 §9.6.6.4: for a symbolic TrueType font (`isSymbolic = true`) with no `/Encoding`
    and an empty `/ToUnicode`, glyph selection MUST use the embedded `/FontFile2` `(1,0)`/`(3,0)`
    `cmap` subtable rather than WinAnsi/ASCII fallback. -/
def resolveTrueTypeGlyphSource
    (isSymbolic hasEncoding hasNonEmptyToUnicode : Bool) : String :=
  if isSymbolic && !hasEncoding then "embeddedCmap"
  else if hasNonEmptyToUnicode then "toUnicode"
  else if hasEncoding then "encoding"
  else "embeddedCmap"

theorem symbolic_no_encoding_uses_embedded_cmap (tu : Bool) :
    resolveTrueTypeGlyphSource true false tu = "embeddedCmap" := rfl

/-- ISO/IEC 14496-22 SFNT `head.macStyle` (bit 0 = bold) and `OS/2` (`usWeightClass >= 600`
    or `fsSelection` bit 5 = 32) fallback when `/BaseFont` and `/FontDescriptor` omit bold flags. -/
def sfntStyleIsBold (macStyle os2WeightClass os2FsSelection : Nat) : Bool :=
  (macStyle &&& 1) != 0 || os2WeightClass >= 600 || (os2FsSelection &&& 32) != 0

/-- ISO/IEC 14496-22 SFNT `head.macStyle` (bit 1 = italic) and `OS/2.fsSelection` (bit 0 = italic)
    fallback when `/BaseFont` and `/FontDescriptor` omit italic flags. -/
def sfntStyleIsItalic (macStyle os2FsSelection : Nat) : Bool :=
  (macStyle &&& 2) != 0 || (os2FsSelection &&& 1) != 0

theorem sfnt_os2_weight_700_is_bold : sfntStyleIsBold 0 700 0 = true := rfl
theorem sfnt_macstyle_bit1_is_italic : sfntStyleIsItalic 2 0 = true := rfl

/-- Adobe Glyph List §2 (referenced by ISO 32000-1 §9.10.2): strip any `.suffix`
    from the first `.` onward (e.g. `"t_h.1"` → `"t_h"`, `"i.noconnect"` → `"i"`). -/
def stripAglSuffix (glyphName : String) : String :=
  takeWhileK glyphName (fun c => c != '.')

theorem stripAglSuffix_ligature : stripAglSuffix "t_h.1" = "t_h" := by decide
theorem stripAglSuffix_alt : stripAglSuffix "i.noconnect" = "i" := by decide

/-- ISO 32000-1 §9.10.2: when `/ToUnicode` is absent, empty, or maps to `U+FFFD`,
    viewers fall back to `/Encoding /Differences` + Adobe Glyph List. -/
def shouldFallbackToAgl (toUnicode? : Option String) : Bool :=
  match toUnicode? with
  | none => true
  | some "" => true
  | some "\uFFFD" => true
  | some _ => false

theorem toUnicode_fffd_falls_back_to_agl : shouldFallbackToAgl (some "\uFFFD") = true := rfl

/-- Adobe Type 1 Font Format §6–§7 `/lenIV`: `lenIV >= 0` (including `0`) uses charstring
    encryption, whereas `lenIV < 0` (typically `-1`) disables charstring encryption. -/
def type1CharstringEncrypted (lenIV : Int) : Bool :=
  lenIV >= 0

theorem type1_lenIV_zero_encrypted : type1CharstringEncrypted 0 = true := rfl
theorem type1_lenIV_neg1_unencrypted : type1CharstringEncrypted (-1) = false := rfl

/-- Pure-scale Type 1 `FontMatrix [a b c d e f]` has zero off-diagonal shear (`b == 0 && c == 0`)
    and non-zero diagonal scale (`a != 0 && d != 0`), allowing direct CFF `FontMatrix` preservation. -/
def isPureScaleFontMatrix (a b c d : Int) : Bool :=
  b == 0 && c == 0 && a != 0 && d != 0

theorem fontMatrix_sheared_not_pure_scale : isPureScaleFontMatrix 1000 0 167 1000 = false := rfl

/-- ISO 32000-1 §9.4.4 `T_rm` anisotropic horizontal scale threshold:
    applies horizontal scaling by `sx / sy` whenever `|sx / sy - 1| > 0.005`
    (equivalently `|sx * 1000 - sy * 1000| > sy * 5` for positive `sy` in milli-points). -/
def anisotropicTrmScaleApplies (sxMilli syMilli : Nat) : Bool :=
  syMilli > 0 && Int.natAbs ((sxMilli : Int) * 1000 - (syMilli : Int) * 1000) > syMilli * 5

theorem trm_w9_096_anisotropic : anisotropicTrmScaleApplies 7680 8000 = true := by decide

end OfficeFormatFacts.PdfFontsSecurity
