namespace OfficeFormatFacts.PdfImageAndFunctions

/-- ISO 32000-1 §8.9.6.4 colour-key `/Mask` tests raw integer sample against `[minVal, maxVal]`. -/
def isColorKeyMasked (sample minVal maxVal : Nat) : Bool :=
  minVal <= sample && sample <= maxVal

/-- ISO 32000-1 §11.6.5.3 `/Matte` un-preblending in milli-units (0..1000):
    `c = m + (c' - m) / alpha` for `alpha > 0`. -/
def unmatteChannelMilli (preblendedMilli matteMilli alphaMilli : Int) : Int :=
  if alphaMilli <= 0 then matteMilli
  else matteMilli + ((preblendedMilli - matteMilli) * 1000) / alphaMilli

theorem unmatte_opaque_is_identity (c m : Int) :
    unmatteChannelMilli c m 1000 = c := by
  unfold unmatteChannelMilli
  simp
  omega

/-- ISO 32000-1 §7.10.4 Type 3 Stitching Function sub-function selection over sorted `/Bounds`. -/
def selectStitchingSubfunction (x : Int) : List Int → Nat
  | [] => 0
  | b :: bs => if x < b then 0 else 1 + selectStitchingSubfunction x bs

theorem stitching_empty_bounds_is_zero (x : Int) :
    selectStitchingSubfunction x [] = 0 := rfl

/-- ISO 32000-1 §7.10.2 valid Type 0 Function `/BitsPerSample` values. -/
def isValidBitsPerSample (bps : Nat) : Bool :=
  [1, 2, 4, 8, 12, 16, 24, 32].contains bps

theorem bps_12_valid : isValidBitsPerSample 12 = true := by native_decide

/-- ISO 32000-1 §8.7.4.3 shading `/Background` applies ONLY to `/PatternType 2` patterns,
    and is ignored by the direct `sh` operator. -/
def shadingUsesBackground (isPatternPaint : Bool) : Bool :=
  isPatternPaint

theorem sh_operator_ignores_background :
    shadingUsesBackground false = false := rfl

/-- ISO 32000-1 §8.11.4.4 OCG visibility combining user override, base state, and `/Usage`
    (`/PrintState` when printing, `/ViewState` when displaying). -/
def effectiveOcgVisible
    (userSet baseVisible isPrint : Bool)
    (printState? viewState? : Option Bool) : Bool :=
  if userSet then baseVisible
  else if !baseVisible then false
  else
    let usage? := if isPrint then printState? else viewState?
    match usage? with
    | some u => u
    | none => true

/-- ISO 32000-1 §8.9.5 Table 89 `/SMaskInData` mode for `/JPXDecode`. -/
def jpxSmaskMode (smaskInData : Nat) : String :=
  match smaskInData with
  | 1 => "unpremultiplied"
  | 2 => "premultiplied"
  | _ => "ignore"

end OfficeFormatFacts.PdfImageAndFunctions
