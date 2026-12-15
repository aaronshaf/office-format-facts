namespace OfficeFormatFacts.PdfPathsExtGState

/-- ISO 32000 §8.4.3.3 line cap style: 0 butt, 1 round, 2 projecting square. -/
def isValidLineCap (lc : Nat) : Bool := lc ≤ 2

theorem buttCap_valid : isValidLineCap 0 = true := rfl

/-- ISO 32000 §8.4.3.4 line join style: 0 miter, 1 round, 2 bevel. -/
def isValidLineJoin (lj : Nat) : Bool := lj ≤ 2

theorem miterJoin_valid : isValidLineJoin 0 = true := rfl

/-- ISO 32000 §8.5.3.3 non-zero winding vs even-odd fill rule. -/
def fillRuleIncludes (evenOdd : Bool) (crossings : Int) : Bool :=
  if evenOdd then crossings.natAbs % 2 == 1 else crossings != 0

theorem zero_crossings_outside (eo : Bool) : fillRuleIncludes eo 0 = false := by
  cases eo <;> rfl

/-- ISO 32000 §7.3.4.3 hex string decoded byte length (odd trailing digit right-padded with 0). -/
def hexStringByteLen (hexDigits : Nat) : Nat := (hexDigits + 1) / 2

theorem hexStringByteLen_even (k : Nat) : hexStringByteLen (2 * k) = k := by
  unfold hexStringByteLen
  omega

/-- ISO 32000 Annex F /Linearized /L must equal actual file byte length. -/
def isValidLinearizedLen (declaredLen actualLen : Nat) : Bool :=
  declaredLen > 0 && declaredLen == actualLen

/-- ISO 32000 §11.6.5.2 soft-mask channel selection (/Alpha vs /Luminosity). -/
def softMaskEffectiveAlpha (isLuminosity : Bool) (alphaVal lumVal : Nat) : Nat :=
  if isLuminosity then lumVal else alphaVal

/-- ISO 32000 §8.4.3.5 miter join falls back to bevel when miterRatio > miterLimit. -/
def miterFallbackToBevel (miterRatioScaled1000 miterLimitScaled1000 : Nat) : Bool :=
  miterRatioScaled1000 > miterLimitScaled1000

/-- ISO 32000-1 §8.5.4: an active clipping path (`W`/`W* n` or Form `/BBox`) MUST clip ALL
    subsequent painted paths in the current `q`/`Q` state — including multi-subpath compound
    fills (`re re f*`) and stroked paths (`S`/`B`/`B*`), not only single filled rectangles. -/
def pathRetainsActiveClip (hasActiveClip : Bool) (subpathCount : Nat) (isStroked : Bool) : Bool :=
  hasActiveClip && (subpathCount > 0 || isStroked)

theorem compound_path_retains_active_clip (n : Nat) (h : n > 0) (st : Bool) :
    pathRetainsActiveClip true n st = true := by
  unfold pathRetainsActiveClip
  simp [h]

/-- ISO 32000-1 §8.2 painter's model: any graphic object emitted at a higher stream index
    paints strictly on top of an earlier object regardless of object kind (path vs image). -/
def paintsOnTop (earlierOpIdx laterOpIdx : Nat) : Bool :=
  laterOpIdx > earlierOpIdx

/-- ISO 32000-1 §11.3.5 / §8.5.4: an Image XObject `Do` inherits active `/BM` and active clip. -/
def imageDoInheritsState (hasActiveBlendMode hasActiveClip : Bool) : Bool × Bool :=
  (hasActiveBlendMode, hasActiveClip)

end OfficeFormatFacts.PdfPathsExtGState
