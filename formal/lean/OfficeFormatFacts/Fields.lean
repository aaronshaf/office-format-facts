/-
  Field read-path helpers. Facts: facts/wml-fields.json, facts/odf-fields.json
-/
namespace OfficeFormatFacts.Fields

inductive ComplexMarker | begin | separate | end
deriving DecidableEq, Repr

inductive ComplexPiece
  | marker (m : ComplexMarker)
  | hiddenInstr (s : String)
  | resultText (s : String)
deriving DecidableEq, Repr

/-- Nested complex fields: stack frames are `true` only after `separate` for that field. -/
def complexDisplayText (pieces : List ComplexPiece) : String :=
  let rec go (stack : List Bool) (acc : String) (xs : List ComplexPiece) : String :=
    match xs with
    | [] => acc
    | ComplexPiece.marker ComplexMarker.begin :: rest =>
      go (false :: stack) acc rest
    | ComplexPiece.marker ComplexMarker.separate :: rest =>
      match stack with
      | [] => go stack acc rest
      | _ :: tail => go (true :: tail) acc rest
    | ComplexPiece.marker ComplexMarker.end :: rest =>
      match stack with
      | _ :: tail => go tail acc rest
      | [] => go stack acc rest
    | ComplexPiece.hiddenInstr _ :: rest => go stack acc rest
    | ComplexPiece.resultText s :: rest =>
      let acc' := if stack ≠ [] && stack.all id then acc ++ s else acc
      go stack acc' rest
  go [] "" pieces

def simpleFieldDisplay (resultText : String) (_instr : String) : String := resultText

theorem simple_field_uses_result : simpleFieldDisplay "42" "PAGE" = "42" := rfl

def flatComplexPieces : List ComplexPiece :=
  [.marker .begin, .hiddenInstr "instr", .marker .separate, .resultText "1", .marker .end]

theorem complex_flat_display : complexDisplayText flatComplexPieces = "1" := by native_decide

def nestedInInstrPieces : List ComplexPiece :=
  [.marker .begin, .hiddenInstr "outer",
   .marker .begin, .hiddenInstr "inner", .marker .separate, .resultText "inner",
   .marker .end, .marker .separate, .resultText "outer", .marker .end]

theorem complex_nested_in_instr : complexDisplayText nestedInInstrPieces = "outer" := by native_decide

def nestedInResultPieces : List ComplexPiece :=
  [.marker .begin, .hiddenInstr "x", .marker .separate, .resultText "A",
   .marker .begin, .hiddenInstr "y", .marker .separate, .resultText "B", .marker .end,
   .resultText "C", .marker .end]

theorem complex_nested_in_result : complexDisplayText nestedInResultPieces = "ABC" := by native_decide

/-- Field refresh decision: locked fields never recalculate; otherwise dirty or `w:updateFields` triggers refresh. -/
def fieldDirtyRefresh (dirty locked updateFields : Bool) : Bool :=
  !locked && (dirty || updateFields)

theorem fieldDirtyRefresh_locked_false (d u : Bool) :
    fieldDirtyRefresh d true u = false := rfl

/-- ODF `text:fixed="true"` freezes a date/time/metadata field value against recalculation. -/
def odfFieldFixedRefresh (isFixed : Bool) : Bool := !isFixed

/-- ECMA-376 `EG_PContent` allows runs, hyperlinks, and nested simple fields inside `w:fldSimple`, not `w:p`. -/
def isSimpleFieldChildAllowed (tag : String) : Bool :=
  ["w:r", "w:hyperlink", "w:fldSimple"].contains tag

theorem fldSimple_rejects_p : isSimpleFieldChildAllowed "w:p" = false := by native_decide
theorem fldSimple_allows_hyperlink : isSimpleFieldChildAllowed "w:hyperlink" = true := by native_decide

end OfficeFormatFacts.Fields