/-
  Tab stop resolution (custom, clear, default 720 twips) and inline break defaults.
  Facts: facts/wml-tabs-breaks.json, facts/odf-tabs-breaks.json
-/
namespace OfficeFormatFacts.TabsBreaks

def DEFAULT_TAB_STOP_TWIPS : Nat := 720

def effectiveTabStops (inherited cleared custom : List Nat) : List Nat :=
  (inherited.filter fun p => !cleared.contains p) ++ custom

def minStopAbove (x : Nat) : List Nat → Option Nat
  | [] => none
  | h :: t =>
    match minStopAbove x t with
    | none => if h > x then some h else none
    | some best => if h > x && h < best then some h else some best

def nextDefaultTab (step x : Nat) : Nat :=
  if step == 0 then x else ((x / step) + 1) * step

def nextTabStop (stops : List Nat) (defaultStep currentX : Nat) : Nat :=
  match minStopAbove currentX stops with
  | some s => s
  | none => nextDefaultTab defaultStep currentX

theorem minStopAbove_gt (x : Nat) :
    ∀ (xs : List Nat) (p : Nat), minStopAbove x xs = some p → p > x
  | [], _, h => by simp [minStopAbove] at h
  | a :: t, p, h => by
    simp only [minStopAbove] at h
    cases hm : minStopAbove x t with
    | none =>
      simp only [hm] at h
      by_cases hgt : a > x
      · simp only [hgt, ite_true, Option.some.injEq] at h
        omega
      · simp [hgt] at h
    | some best =>
      simp only [hm] at h
      have hbest := minStopAbove_gt x t best hm
      by_cases hc : a > x ∧ a < best
      · simp only [hc, decide_true, Bool.and_self, ite_true, Option.some.injEq] at h
        omega
      · simp only [Bool.and_eq_true, decide_eq_true_eq, hc, ite_false, Option.some.injEq] at h
        omega

theorem nextDefaultTab_gt (step x : Nat) (h : step > 0) :
    nextDefaultTab step x > x := by
  have hne : step ≠ 0 := Nat.ne_of_gt h
  simp only [nextDefaultTab, beq_iff_eq, hne, ite_false]
  have hdiv : step * (x / step) + x % step = x := Nat.div_add_mod x step
  have hmod : x % step < step := Nat.mod_lt x h
  rw [Nat.add_mul, Nat.one_mul, Nat.mul_comm (x / step) step]
  omega

theorem nextTabStop_strictly_advances (stops : List Nat) (step x : Nat) (h : step > 0) :
    nextTabStop stops step x > x := by
  cases hm : minStopAbove x stops with
  | some s =>
    simp [nextTabStop, hm]
    exact minStopAbove_gt x stops s hm
  | none =>
    simp [nextTabStop, hm]
    exact nextDefaultTab_gt step x h

theorem clear_excludes_inherited (inh clr : List Nat) (p : Nat) (hc : p ∈ clr) :
    p ∉ effectiveTabStops inh clr [] := by
  simp [effectiveTabStops]
  exact fun _ => hc

def odfSpaceCount (c? : Option Nat) : Nat := c?.getD 1

theorem odfSpaceCount_none : odfSpaceCount none = 1 := rfl

def wmlBreakKind (t? : Option String) : String := t?.getD "textWrapping"

theorem wmlBreakKind_default : wmlBreakKind none = "textWrapping" := rfl

/-- `w:tab/@w:val="bar"` draws a vertical bar rule without advancing the inline tab cursor. -/
def tabStopSkipsBar (kind : String) : Bool := kind == "bar"

theorem bar_tab_skipped : tabStopSkipsBar "bar" = true := rfl

/-- Valid ECMA-376 `ST_TabTlc` leader character values. -/
def isValidTabLeader (leader : String) : Bool :=
  ["none", "dot", "hyphen", "underscore", "heavy", "middleDot"].contains leader

theorem leader_middleDot_valid : isValidTabLeader "middleDot" = true := by native_decide

/-- `w:br/@w:clear` defaults to `"none"` when omitted. -/
def wmlClearDefault (clear? : Option String) : String := clear?.getD "none"

theorem wmlClearDefault_none : wmlClearDefault none = "none" := rfl

/-- ECMA-376 §17.3.1.12 & §17.3.1.38: when `hangingTwips > 0`, an implicit left tab stop sits
    at `leftTwips` so a first `<w:tab/>` before `leftTwips` advances to `leftTwips`. -/
def nextTabWithHanging (stops : List Nat) (defaultStep leftTwips hangingTwips curX : Nat) : Nat :=
  let allStops := if hangingTwips > 0 then leftTwips :: stops else stops
  nextTabStop allStops defaultStep curX

theorem hanging_tab_hits_left_stop :
    nextTabWithHanging [9072] 720 1134 425 709 = 1134 := by native_decide

end OfficeFormatFacts.TabsBreaks
