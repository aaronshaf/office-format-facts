/-
  List numbering counters. Facts: facts/wml-numbering.json, facts/odf-numbering.json
-/
namespace OfficeFormatFacts.Numbering

structure LevelDef where
  start : Nat := 1
deriving DecidableEq, Repr

structure NumInstance where
  abstract : List LevelDef
  overrides : List (Nat × LevelDef)
deriving DecidableEq, Repr

def effectiveLevel (inst : NumInstance) (ilvl : Nat) : LevelDef :=
  match inst.overrides.find? (·.1 == ilvl) with
  | some (_, lvl) => lvl
  | none =>
    match inst.abstract[ilvl]? with
    | some lvl => lvl
    | none => {}

def resolveStart (base : Nat) (override? : Option Nat) : Nat :=
  override?.getD base

structure Counter where
  next : Nat
deriving DecidableEq, Repr

def bump (c : Counter) : Counter × Nat :=
  let v := c.next
  ({ next := v + 1 }, v)

def restartAt (start : Nat) : Counter :=
  { next := start }

theorem bump_returns_value : (bump { next := 3 }).snd = 3 := rfl

def odfLevelIndex (levelAttr : Nat) : Nat := levelAttr.pred

theorem odf_level_zero (n : Nat) (h : n ≥ 1) : odfLevelIndex n + 1 = n := by
  simp [odfLevelIndex]
  omega

/-- WordprocessingML `w:ilvl` is bounded to 0..8 (9 levels). -/
def clampIlvl (lvl : Nat) : Nat := min lvl 8

theorem clampIlvl_le_8 (lvl : Nat) : clampIlvl lvl ≤ 8 := by
  unfold clampIlvl
  omega

/-- `w:numId/@w:val="0"` explicitly suppresses list numbering inherited from a style. -/
def isNumZeroSuppressed (numId : Nat) : Bool := numId == 0

theorem numZero_suppressed : isNumZeroSuppressed 0 = true := rfl

/-- ODF `text:continue-list` (IDREF) takes precedence over boolean `text:continue-numbering`. -/
def odfContinuePrecedence (hasContinueList : Bool) (continueNumbering : Bool) : String :=
  if hasContinueList then "continue-list"
  else if continueNumbering then "continue-numbering"
  else "restart"

theorem odfContinue_list_beats_flag (f : Bool) :
    odfContinuePrecedence true f = "continue-list" := rfl

end OfficeFormatFacts.Numbering