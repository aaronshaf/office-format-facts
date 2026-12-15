namespace OfficeFormatFacts.PdfDocFormatting

/-- ISO 32000 §9.4.4 horizontal glyph advance in thousandths of a point (integer arithmetic).
    `w0` and `tjAdj` are in 1000-unit glyph space; `tfs`, `tc`, `tw` are in points; `tzPct` is horizontal scaling %. -/
def pdfHorizGlyphAdvanceMilliPt
    (w0 tjAdj tfs tc tw : Int) (isSingleByteSpace : Bool) (tzPct : Int) : Int :=
  let twTerm := if isSingleByteSpace then tw else 0
  let unscaledMilli := (w0 - tjAdj) * tfs + (tc + twTerm) * 1000
  (unscaledMilli * tzPct) / 100

theorem horiz_advance_zero_tz (w0 tj tfs tc tw : Int) (sp : Bool) :
    pdfHorizGlyphAdvanceMilliPt w0 tj tfs tc tw sp 0 = 0 := by
  unfold pdfHorizGlyphAdvanceMilliPt
  simp

/-- ISO 32000 §7.7.3.3 viewport dimensions (width, height) from CropBox `[x0, y0, x1, y1]` and `/Rotate`. -/
def pdfViewportDims (x0 y0 x1 y1 rotDeg : Int) : Int × Int :=
  let w := x1 - x0
  let h := y1 - y0
  let r := ((rotDeg % 360) + 360) % 360
  if r == 90 || r == 270 then (h, w) else (w, h)

/-- Screen Y-down coordinate from PDF Y-up coordinate at `/Rotate 0`. -/
def pdfToViewportY (cropTopY pdfY : Int) : Int :=
  cropTopY - pdfY

/-- ISO 32000 §9.3.6 Text rendering modes 4..7 accumulate glyph outlines into the text clipping path. -/
def pdfTextRenderingClips (tr : Nat) : Bool :=
  tr >= 4 && tr <= 7

/-- ISO 32000 §9.3.6 Text rendering modes 0, 2, 4, 6 fill glyphs. -/
def pdfTextRenderingFills (tr : Nat) : Bool :=
  tr == 0 || tr == 2 || tr == 4 || tr == 6

/-- ISO 32000 §9.3.3 `Tw` word spacing applies ONLY to single-byte character code 0x20 (32). -/
def pdfWordSpacingApplies (isMultiByte : Bool) (charCode : Nat) : Bool :=
  !isMultiByte && charCode == 32

theorem cid_never_gets_word_spacing (c : Nat) :
    pdfWordSpacingApplies true c = false := rfl

/-- Effective rendered font size from `Tf` size and `Tm` vertical scale. -/
def pdfEffectiveFontSize (tfs tmScaleY : Int) : Nat :=
  (tfs * tmScaleY).natAbs

/-- Classify a `TJ` numeric adjustment (thousandths of em, negative = widen)
    relative to the font's space glyph width (`spaceWidth`, thousandths of em):
    - `gap < 100`: intra-word kerning (or tightening)
    - `100 <= gap < spaceWidth / 2`: letter-spaced tracking (not a word space)
    - `spaceWidth / 2 <= gap < 1.5 * spaceWidth`: word space
    - `gap >= 1.5 * spaceWidth`: tabular/column jump (split into new positioned run) -/
def classifyTjAdjustment (tjAdj spaceWidth : Int) : String :=
  let gap := -tjAdj
  if gap < 100 then "kerning"
  else if gap * 2 < spaceWidth then "tracking"
  else if gap * 2 < spaceWidth * 3 then "wordSpace"
  else "tabularJump"

theorem nonneg_tj_is_kerning (tj sw : Int) (h : tj >= 0) :
    classifyTjAdjustment tj sw = "kerning" := by
  unfold classifyTjAdjustment
  have hlt : -tj < 100 := by omega
  simp [hlt]

/-- Abbreviated PostScript `/BaseFont` suffix -> numeric CSS/PDF font weight (400..900). -/
def parseBaseFontWeight (suffix : String) : Nat :=
  if suffix == "-Blk" || suffix == "-BlkCn" || suffix == "-Black" then 900
  else if suffix == "-Bd" || suffix == "-BdIt" || suffix == "-Bold" then 700
  else if suffix == "-Dm" || suffix == "-SemiBd" || suffix == "-Demi" then 600
  else 400

theorem blkCn_weight_is_900 : parseBaseFontWeight "-BlkCn" = 900 := rfl

end OfficeFormatFacts.PdfDocFormatting
