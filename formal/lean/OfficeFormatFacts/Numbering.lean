/-
  List numbering counters (CC0). Facts: facts/wml-numbering.json, facts/odf-numbering.json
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

end OfficeFormatFacts.Numbering