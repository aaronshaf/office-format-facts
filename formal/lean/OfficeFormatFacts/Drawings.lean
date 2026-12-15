/-
  Drawings, inline vs anchor placement, EMU-to-pixel scaling, and crop clamping.
  Facts: facts/wml-drawings-images.json, facts/odf-frames-images.json
-/
namespace OfficeFormatFacts.Drawings

def EMU_PER_INCH : Nat := 914400
def EMU_PER_PX_96 : Nat := 9525

def emuToPxFloor (emu dpi : Nat) : Nat :=
  (emu * dpi) / EMU_PER_INCH

theorem emu_96dpi_inch_exact : emuToPxFloor EMU_PER_INCH 96 = 96 := by decide
theorem emu_96dpi_step : EMU_PER_PX_96 * 96 = EMU_PER_INCH := by decide

def croppedExtent (total leftPct1000 rightPct1000 : Nat) : Nat :=
  if leftPct1000 + rightPct1000 ≥ 100000 then 0
  else (total * (100000 - (leftPct1000 + rightPct1000))) / 100000

theorem croppedExtent_le_total (total l r : Nat) :
    croppedExtent total l r ≤ total := by
  unfold croppedExtent
  split
  · exact Nat.zero_le total
  · have hmul : total * (100000 - (l + r)) ≤ total * 100000 :=
      Nat.mul_le_mul_left total (Nat.sub_le 100000 (l + r))
    calc
      (total * (100000 - (l + r))) / 100000 ≤ (total * 100000) / 100000 :=
        Nat.div_le_div_right hmul
      _ = total := Nat.mul_div_cancel total (by decide)

inductive WrapMode | none | square | topAndBottom
deriving DecidableEq, Repr

def wmlWrapToOdf : String → Option String
  | "wrapNone" => some "run-through"
  | "wrapSquare" => some "parallel"
  | "wrapTopAndBottom" => some "none"
  | "wrapTight" => some "dynamic"
  | "wrapThrough" => some "dynamic"
  | _ => none

def wmlDrawingAnchorToOdf : String → Option String
  | "inline" => some "as-char"
  | "anchor" => some "paragraph"
  | _ => none

/-- ODF `style:wrap` modes that flow text alongside a floating frame (`biggest` included). -/
def odfWrapAllowsSideText (wrap : String) : Bool :=
  ["parallel", "left", "right", "dynamic", "biggest"].contains wrap

theorem biggest_allows_side_text : odfWrapAllowsSideText "biggest" = true := by native_decide

/-- `wp:anchor/@behindDoc` z-layer placement relative to document text. -/
def wmlAnchorLayer (behindDoc : Bool) : String :=
  if behindDoc then "behind-text" else "in-front"

/-- ODF `draw:frame` representation fallback cascade: `draw:object` > `draw:object-ole` > `draw:image`. -/
def odfFrameFallbackKind (hasObj hasOle hasImg : Bool) : String :=
  if hasObj then "object"
  else if hasOle then "object-ole"
  else if hasImg then "image"
  else "none"

theorem frameFallback_obj_wins (o i : Bool) : odfFrameFallbackKind true o i = "object" := rfl

/-- MS-WMF §2.3.2.3 `META_PLACEABLE` Aldus Placeable header magic (`0x9AC6CDD7`). -/
def isWmfPlaceableMagic (magic : Nat) : Bool :=
  magic == 0x9AC6CDD7

theorem wmf_magic_valid : isWmfPlaceableMagic 0x9AC6CDD7 = true := rfl

/-- MS-WMF §2.3.2.3: convert logical WMF bbox span `(hi - lo)` at `inch` units-per-inch
    into twips (`(hi - lo) * 1440 / inch`; returns `0` safely when `inch <= 0`). -/
def wmfExtentTwips (lo hi inch : Int) : Int :=
  if inch <= 0 then 0 else ((hi - lo) * 1440) / inch

theorem wmf_extent_1440_inch : wmfExtentTwips 0 2880 1440 = 2880 := rfl

/-- MS-WMF §2.1.1.16: `MM_ISOTROPIC` (`7`) preserves uniform aspect ratio;
    `MM_ANISOTROPIC` (`8`) scales x and y independently. -/
def wmfIsIsotropicMapMode (mapMode : Nat) : Bool :=
  mapMode == 7

theorem wmf_mode7_isotropic : wmfIsIsotropicMapMode 7 = true := rfl

end OfficeFormatFacts.Drawings
