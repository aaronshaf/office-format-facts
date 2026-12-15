namespace OfficeFormatFacts.PdfArchivalAndForms

/-- PDF/A-1 (ISO 19005-1) forbids encryption, transparency, LZWDecode, JBIG2Decode, and JPXDecode. -/
def isPdfA1Permitted (hasEncrypt hasTransparency : Bool) (filterName : String) : Bool :=
  !hasEncrypt &&
  !hasTransparency &&
  filterName != "LZWDecode" &&
  filterName != "JBIG2Decode" &&
  filterName != "JPXDecode"

theorem pdfA1_forbids_lzw (enc tr : Bool) :
    isPdfA1Permitted enc tr "LZWDecode" = false := by
  unfold isPdfA1Permitted
  simp

/-- PDF/X (ISO 15930) forbids specifying both `/TrimBox` and `/ArtBox` on the same page. -/
def pdfXBoxConflict (hasTrimBox hasArtBox : Bool) : Bool :=
  hasTrimBox && hasArtBox

theorem pdfX_both_trim_and_art_conflicts :
    pdfXBoxConflict true true = true := rfl

/-- ISO 32000-1 §9.6.4 subset font tag: exactly 6 uppercase ASCII letters A..Z followed by '+'. -/
def isAsciiUpper (c : Char) : Bool :=
  c.toNat >= 65 && c.toNat <= 90

def isValidSubsetPrefix (baseFont : String) : Bool :=
  let cs := baseFont.toList
  match cs with
  | c0 :: c1 :: c2 :: c3 :: c4 :: c5 :: c6 :: _ =>
      isAsciiUpper c0 && isAsciiUpper c1 && isAsciiUpper c2 &&
      isAsciiUpper c3 && isAsciiUpper c4 && isAsciiUpper c5 &&
      c6 == '+'
  | _ => false

/-- ISO 32000-1 §12.7.3.3 `/Q` quadding: 0 = left (default), 1 = center, 2 = right. -/
def resolveFormFieldQuadding (q : Nat) : String :=
  match q with
  | 1 => "center"
  | 2 => "right"
  | _ => "left"

/-- ISO 32000-1 §12.7.4.3 Comb `/Tx` field cell width in thousandths of a point.
    Returns 0 safely when `maxLen == 0`. -/
def combCellWidthMilliPt (rectWidthPts maxLen : Nat) : Nat :=
  if maxLen == 0 then 0 else (rectWidthPts * 1000) / maxLen

theorem comb_zero_maxlen_safe (w : Nat) :
    combCellWidthMilliPt w 0 = 0 := rfl

/-- ISO 32000-1 §12.7.3.3 `0 Tf` in `/DA` requests automatic font-size fitting to widget `/Rect`. -/
def isAutoFontSizeDa (tfSizeMilliPt : Int) : Bool :=
  tfSizeMilliPt == 0

/-- ISO 32000-1 §8.9.7 inline image `EI` terminator requires preceding whitespace and
    following whitespace or PDF delimiter. -/
def isValidInlineImageEnd (prevIsWhitespace nextIsWhitespaceOrDelim : Bool) : Bool :=
  prevIsWhitespace && nextIsWhitespaceOrDelim

end OfficeFormatFacts.PdfArchivalAndForms
