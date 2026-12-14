/-
  Field read-path helpers (CC0). Facts: facts/wml-fields.json, facts/odf-fields.json
-/
namespace OfficeFormatFacts.Fields

inductive ComplexMarker | begin | separate | end
deriving DecidableEq, Repr

inductive ComplexPiece
  | marker (m : ComplexMarker)
  | hiddenInstr (s : String)
  | resultText (s : String)
deriving DecidableEq, Repr

def complexDisplayText (pieces : List ComplexPiece) : String :=
  let rec go (mode : Bool) (acc : String) (xs : List ComplexPiece) : String :=
    match xs with
    | [] => acc
    | ComplexPiece.marker ComplexMarker.separate :: rest => go true acc rest
    | ComplexPiece.marker ComplexMarker.end :: _ => acc
    | ComplexPiece.marker _ :: rest => go false acc rest
    | ComplexPiece.hiddenInstr _ :: rest => go mode acc rest
    | ComplexPiece.resultText s :: rest =>
      go mode (if mode then acc ++ s else acc) rest
  go false "" pieces

def simpleFieldDisplay (resultText : String) (_instr : String) : String := resultText

theorem simple_field_uses_result : simpleFieldDisplay "42" "PAGE" = "42" := rfl

end OfficeFormatFacts.Fields