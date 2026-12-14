/-
  Presentation transitions, aspect ratio presets, click-group steps, and slide-jump bounds.
  Facts: facts/pml-transitions-timing.json, facts/odf-presentation-transitions.json
-/
namespace OfficeFormatFacts.PresentationTransitions

def SLIDE_4_3_CX_EMU : Nat := 9144000
def SLIDE_16_9_CX_EMU : Nat := 12192000
def SLIDE_STD_CY_EMU : Nat := 6858000

def transitionSpeedMs (spd : String) : Nat :=
  if spd == "fast" then 500
  else if spd == "slow" then 1000
  else 750

theorem transitionSpeedMs_pos (spd : String) :
    0 < transitionSpeedMs spd := by
  unfold transitionSpeedMs
  split
  · omega
  · split <;> omega

def classifyAspectRatio (cx cy : Nat) : String :=
  if cx = 0 ∨ cy = 0 then "custom"
  else if cx * 9 = cy * 16 then "16:9"
  else if cx * 3 = cy * 4 then "4:3"
  else "custom"

theorem std_16_9_aspect :
    classifyAspectRatio SLIDE_16_9_CX_EMU SLIDE_STD_CY_EMU = "16:9" := rfl

theorem std_4_3_aspect :
    classifyAspectRatio SLIDE_4_3_CX_EMU SLIDE_STD_CY_EMU = "4:3" := rfl

def countRevealedByClickAux : Nat → List String → Nat
  | _, [] => 0
  | rem, s :: rest =>
    if s == "onClick" then
      match rem with
      | 0 => 0
      | r + 1 => 1 + countRevealedByClickAux r rest
    else
      1 + countRevealedByClickAux rem rest

def countRevealedByClick (clicks : Nat) (steps : List String) : Nat :=
  countRevealedByClickAux clicks steps

theorem countRevealedByClickAux_le (rem : Nat) (steps : List String) :
    countRevealedByClickAux rem steps ≤ steps.length := by
  induction steps generalizing rem with
  | nil => simp [countRevealedByClickAux]
  | cons s rest ih =>
    simp only [countRevealedByClickAux, List.length_cons]
    by_cases hs : s == "onClick"
    · simp only [hs, ↓reduceIte]
      cases rem with
      | zero => dsimp only; omega
      | succ r => dsimp only; have := ih r; omega
    · simp only [hs, Bool.false_eq_true, ↓reduceIte]
      have := ih rem
      omega

theorem countRevealedByClick_le (clicks : Nat) (steps : List String) :
    countRevealedByClick clicks steps ≤ steps.length :=
  countRevealedByClickAux_le clicks steps

def resolveSlideJumpTarget (slideCount currentIdx : Nat) (action : String) : Option Nat :=
  if slideCount = 0 then none
  else if action == "first" then some 0
  else if action == "last" then some (slideCount - 1)
  else if action == "next" then
    if currentIdx + 1 < slideCount then some (currentIdx + 1) else none
  else if action == "prev" then
    if currentIdx > 0 ∧ currentIdx - 1 < slideCount then some (currentIdx - 1) else none
  else none

theorem slideJump_lt_count (slideCount currentIdx : Nat) (action : String) (dst : Nat)
    (h : resolveSlideJumpTarget slideCount currentIdx action = some dst) :
    dst < slideCount := by
  unfold resolveSlideJumpTarget at h
  by_cases h0 : slideCount = 0
  · simp [h0] at h
  · simp only [h0, ↓reduceIte] at h
    by_cases hf : action == "first"
    · simp [hf] at h; omega
    · simp only [hf, Bool.false_eq_true, ↓reduceIte] at h
      by_cases hl : action == "last"
      · simp [hl] at h; omega
      · simp only [hl, Bool.false_eq_true, ↓reduceIte] at h
        by_cases hn : action == "next"
        · simp only [hn, ↓reduceIte] at h
          split at h
          · cases h; omega
          · cases h
        · simp only [hn, Bool.false_eq_true, ↓reduceIte] at h
          by_cases hp : action == "prev"
          · simp only [hp, ↓reduceIte] at h
            split at h
            · cases h; omega
            · cases h
          · simp [hp] at h

end OfficeFormatFacts.PresentationTransitions
