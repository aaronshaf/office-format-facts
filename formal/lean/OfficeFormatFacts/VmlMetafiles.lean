/-
  VML shape coordinate projection, flip normalization, fixed-point opacity conversion,
  and WMF/EMF/EMF+ header and record constants.
  Facts: facts/vml-shapes-drawings.json, facts/metafile-wmf-emf.json
-/
namespace OfficeFormatFacts.VmlMetafiles

/-- VML `coordorigin`/`coordsize` projection of a child coordinate into a box extent
    (returns `0` when `coordsize` is zero). -/
def vmlProjectCoord (x coordOrigin coordSize boxExtent : Int) : Int :=
  if coordSize == 0 then 0 else ((x - coordOrigin) * boxExtent) / coordSize

theorem vmlProject_origin_zero (coordOrigin coordSize boxExtent : Int) :
    vmlProjectCoord coordOrigin coordOrigin coordSize boxExtent = 0 := by
  unfold vmlProjectCoord
  split <;> simp

/-- VML `65536f` fixed-point value (opacity, crop) converted to per-mille. -/
def vmlFixed65536ToPerMille (fixedVal : Int) : Int :=
  (fixedVal * 1000) / 65536

theorem vmlFixed_full_is_1000 : vmlFixed65536ToPerMille 65536 = 1000 := by decide

/-- VML `flip` attribute: returns `(flipX, flipY)`. -/
def vmlNormalizeFlip (flipAttr : String) : Bool × Bool :=
  match flipAttr with
  | "x" => (true, false)
  | "y" => (false, true)
  | "xy" => (true, true)
  | "yx" => (true, true)
  | _ => (false, false)

theorem vmlFlip_xy_both : vmlNormalizeFlip "xy" = (true, true) := by decide

/-- MS-EMF `EMR_HEADER` signature field `" EMF"` (`0x464D4520`). -/
def isEmfSignature (sig : Nat) : Bool :=
  sig == 0x464D4520

theorem emf_sig_valid : isEmfSignature 0x464D4520 = true := by decide

/-- MS-EMF frame extent: hundredth-millimetre span to twips.
    2540 hundredth-mm = 1 inch = 1440 twips. -/
def emfFrameHundredthMmToTwips (lo hi : Int) : Int :=
  ((hi - lo) * 1440) / 2540

theorem emf_inch_is_1440_twips : emfFrameHundredthMmToTwips 0 2540 = 1440 := by decide

/-- MS-EMF stock object flag: handles with the high bit set name stock objects. -/
def emfIsStockObject (ihObject : Nat) : Bool :=
  decide (ihObject ≥ 0x80000000)

theorem emf_white_brush_is_stock : emfIsStockObject 0x80000000 = true := by decide

/-- MS-EMFPLUS `EMR_COMMENT` identifier `"EMF+"` (`0x2B464D45`). -/
def isEmfPlusCommentId (id : Nat) : Bool :=
  id == 0x2B464D45

theorem emfplus_id_valid : isEmfPlusCommentId 0x2B464D45 = true := by decide

/-- MS-EMFPLUS header flags: bit 0x0001 marks dual (EMF and EMF+) mode. -/
def emfPlusIsDualMode (flags : Nat) : Bool :=
  (flags &&& 1) != 0

theorem emfplus_flag1_is_dual : emfPlusIsDualMode 1 = true := by decide

/-- MS-EMFPLUS record flags: bit 0x8000 marks a continuation record. -/
def emfPlusIsContinuation (flags : Nat) : Bool :=
  (flags &&& 0x8000) != 0

theorem emfplus_flag8000_cont : emfPlusIsContinuation 0x8000 = true := by decide

end OfficeFormatFacts.VmlMetafiles
