namespace OfficeFormatFacts.PdfColorAndProducers

/-- ISO 32000 §10.3.5 naive DeviceCMYK -> DeviceRGB fallback in milli-units [0..1000]. -/
def pdfCmykToRgbMilli (c m y k : Nat) : Nat × Nat × Nat :=
  let r := 1000 - min 1000 (c + k)
  let g := 1000 - min 1000 (m + k)
  let b := 1000 - min 1000 (y + k)
  (r, g, b)

theorem cmyk_black_is_rgb_zero : pdfCmykToRgbMilli 0 0 0 1000 = (0, 0, 0) := rfl

/-- ISO 32000 §8.3.4 matrix singularity test: determinant ad - bc == 0. -/
def pdfIsSingularMatrix (a b c d : Int) : Bool :=
  a * d - b * c == 0

/-- ISO 32000 §8.5.2.1 signed winding direction of `x y w h re`. -/
def pdfRectWindingSign (w h : Int) : Int :=
  let area := w * h
  if area > 0 then 1 else if area < 0 then -1 else 0

/-- ISO 32000 §8.6.6.3 `/Indexed` palette max `hival <= 255`. -/
def pdfIndexedHivalValid (hival : Nat) : Bool :=
  hival ≤ 255

/-- Merged-PDF font cache key must distinguish indirect `(objNum, genNum)` even when `/BaseFont` matches. -/
def pdfFontCacheKeysDistinct (obj1 gen1 obj2 gen2 : Nat) : Bool :=
  obj1 != obj2 || gen1 != gen2

/-- ISO 32000 §8.6.5.8 standard rendering intents. -/
def pdfIsValidRenderingIntent (intent : String) : Bool :=
  match intent with
  | "AbsoluteColorimetric" | "RelativeColorimetric" | "Saturation" | "Perceptual" => true
  | _ => false

/-- ISO 32000-2 §14.8.4.5 `/Hn` heading level valid iff `level >= 1`. -/
def pdfHeadingLevelValid (level : Nat) : Bool :=
  level >= 1

end OfficeFormatFacts.PdfColorAndProducers
