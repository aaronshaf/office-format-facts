namespace OfficeFormatFacts.PdfViewerEdgeCases

/-- ISO 32000-1 §7.4.4.4 Flate/LZW predictor row byte width: `ceil(columns * colors * bpc / 8)`. -/
def predictorRowBytes (columns colors bpc : Nat) : Nat :=
  (columns * colors * bpc + 7) / 8

theorem predictor_row_bytes_zero_cols (colors bpc : Nat) :
    predictorRowBytes 0 colors bpc = 0 := by
  unfold predictorRowBytes
  simp

/-- ISO 32000-1 §7.4.4.4 Flate/LZW predictor pixel byte width: `ceil(colors * bpc / 8)`. -/
def predictorPixelBytes (colors bpc : Nat) : Nat :=
  (colors * bpc + 7) / 8

/-- ISO 32000-1 §7.4.4.4 valid `/Predictor` values: 1 (none), 2 (TIFF), or 10..15 (PNG). -/
def isValidPdfPredictor (p : Nat) : Bool :=
  p == 1 || p == 2 || (p >= 10 && p <= 15)

theorem predictor_12_png_up_valid :
    isValidPdfPredictor 12 = true := rfl

/-- ISO 32000-1 §11.6.5.2 `/SMask /Luminosity` Rec.601 luma in milli-units (0..1000). -/
def luminosityMilli (rMilli gMilli bMilli : Nat) : Nat :=
  (300 * rMilli + 590 * gMilli + 110 * bMilli) / 1000

theorem luminosity_white_is_1000 :
    luminosityMilli 1000 1000 1000 = 1000 := rfl

/-- ISO 32000-1 §7.6.1 objects exempt from encryption: `/Encrypt`, `/XRef` streams, and unencrypted `/Metadata`. -/
def shouldEncryptPdfObject (objNum encryptObjNum : Nat) (isXrefStream isUnencryptedMeta : Bool) : Bool :=
  objNum != encryptObjNum && !isXrefStream && !isUnencryptedMeta

/-- ISO 32000-1 §7.11.3 File Specification filename key precedence: UF > F > Unix > DOS > Mac. -/
def fileSpecKeyPriority (hasUf hasF hasUnix hasDos hasMac : Bool) : String :=
  if hasUf then "UF"
  else if hasF then "F"
  else if hasUnix then "Unix"
  else if hasDos then "DOS"
  else if hasMac then "Mac"
  else "none"

/-- ISO 32000-1 §7.5.4 maximum valid xref generation number is 65535. -/
def isValidXrefGen (gen : Nat) : Bool :=
  gen <= 65535

/-- ISO 32000-1 §8.4.3.2 hairline `0 w` clamps to 1 device pixel (`minDevicePixelMilliPt`). -/
def clampHairlineWidthMilliPt (lineWidthMilliPt minDevicePixelMilliPt : Nat) : Nat :=
  if lineWidthMilliPt == 0 then minDevicePixelMilliPt else lineWidthMilliPt

end OfficeFormatFacts.PdfViewerEdgeCases
