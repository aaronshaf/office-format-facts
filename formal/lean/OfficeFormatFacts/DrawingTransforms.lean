/-
  DrawingML rotation modular wrapping, flip involutions, and group coordinate transforms.
  Facts: facts/dml-shapes-transforms.json, facts/odf-draw-shapes-tables.json
-/
namespace OfficeFormatFacts.DrawingTransforms

def FULL_TURN_ANGLE : Nat := 21600000

def normDmlAngle (rot : Int) : Nat :=
  Int.toNat (rot.emod (FULL_TURN_ANGLE : Int))

theorem normDmlAngle_lt (rot : Int) :
    normDmlAngle rot < FULL_TURN_ANGLE := by
  unfold normDmlAngle
  have hpos : (0 : Int) < (FULL_TURN_ANGLE : Int) := by decide
  have hlo : 0 ≤ rot.emod (FULL_TURN_ANGLE : Int) := Int.emod_nonneg rot (by omega)
  have hhi : rot.emod (FULL_TURN_ANGLE : Int) < FULL_TURN_ANGLE := Int.emod_lt_of_pos rot hpos
  omega

theorem normDmlAngle_fullTurn : normDmlAngle 21600000 = 0 := by decide

def applyFlip (base flip : Bool) : Bool :=
  base != flip

theorem flip_involution (b f : Bool) :
    applyFlip (applyFlip b f) f = b := by
  cases b <;> cases f <;> decide

def mapGroupCoord (off : Int) (ext : Nat) (chOff : Int) (chExt : Nat) (coord : Int) : Int :=
  if chExt = 0 then off + coord
  else off + ((coord - chOff) * (ext : Int)) / (chExt : Int)

theorem mapGroupCoord_anchor (off : Int) (ext : Nat) (chOff : Int) (chExt : Nat) (h : chExt > 0) :
    mapGroupCoord off ext chOff chExt chOff = off := by
  unfold mapGroupCoord
  have hnz : chExt ≠ 0 := by omega
  simp [hnz]

def mapGroupExt (ext chExt childExt : Nat) : Nat :=
  if chExt = 0 then childExt else (childExt * ext) / chExt

theorem mapGroupExt_identity (scale childExt : Nat) (h : scale > 0) :
    mapGroupExt scale scale childExt = childExt := by
  unfold mapGroupExt
  have hnz : scale ≠ 0 := by omega
  simp [hnz, Nat.mul_div_cancel childExt h]

end OfficeFormatFacts.DrawingTransforms
