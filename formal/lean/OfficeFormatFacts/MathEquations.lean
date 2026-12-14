/-
  OMML <-> MathML tag correspondence, fraction kind defaulting, and delimiter balance safety.
  Facts: facts/omml-math.json, facts/odf-math.json
-/
namespace OfficeFormatFacts.MathEquations

inductive MathTag where
  | frac
  | sup
  | sub
  | subSup
  | run
  deriving Repr, BEq, DecidableEq

def mathTagToOmml : MathTag → String
  | .frac => "f"
  | .sup => "sSup"
  | .sub => "sSub"
  | .subSup => "sSubSup"
  | .run => "r"

def mathTagToMathMl : MathTag → String
  | .frac => "mfrac"
  | .sup => "msup"
  | .sub => "msub"
  | .subSup => "msubsup"
  | .run => "mi"

def ommlToMathMl (tag : String) : Option String :=
  if tag == "f" then some "mfrac"
  else if tag == "sSup" then some "msup"
  else if tag == "sSub" then some "msub"
  else if tag == "sSubSup" then some "msubsup"
  else if tag == "r" then some "mi"
  else none

def mathMlToOmml (tag : String) : Option String :=
  if tag == "mfrac" then some "f"
  else if tag == "msup" then some "sSup"
  else if tag == "msub" then some "sSub"
  else if tag == "msubsup" then some "sSubSup"
  else if tag == "mi" then some "r"
  else none

theorem mathTag_omml_mathml_roundtrip (t : MathTag) :
    ommlToMathMl (mathTagToOmml t) = some (mathTagToMathMl t) ∧
    mathMlToOmml (mathTagToMathMl t) = some (mathTagToOmml t) := by
  cases t <;> decide

def effectiveFracType : Option String → String
  | none => "bar"
  | some "" => "bar"
  | some s => s

theorem fracType_default_bar : effectiveFracType none = "bar" := rfl

def scanParens : Nat → List Char → Option Nat
  | d, [] => some d
  | d, c :: rest =>
    if c = '(' then scanParens (d + 1) rest
    else if c = ')' then
      match d with
      | 0 => none
      | k + 1 => scanParens k rest
    else scanParens d rest

def isParensBalanced (s : String) : Bool :=
  scanParens 0 s.data == some 0

theorem unmatched_close_fails (rest : List Char) :
    scanParens 0 (')' :: rest) = none := rfl

theorem scanParens_append (cs ds : List Char) (d1 d2 : Nat)
    (h : scanParens d1 cs = some d2) :
    scanParens d1 (cs ++ ds) = scanParens d2 ds := by
  induction cs generalizing d1 with
  | nil =>
    simp only [scanParens, List.nil_append] at h ⊢
    cases h
    rfl
  | cons c tail ih =>
    simp only [List.cons_append, scanParens] at h ⊢
    by_cases hopen : c = '('
    · simp only [hopen, ↓reduceIte] at h ⊢
      exact ih (d1 + 1) h
    · by_cases hclose : c = ')'
      · simp only [hopen, ↓reduceIte, hclose] at h ⊢
        cases d1 with
        | zero => contradiction
        | succ k => exact ih k h
      · simp only [hopen, ↓reduceIte, hclose] at h ⊢
        exact ih d1 h

theorem scanParens_balanced_concat (a b : List Char)
    (ha : scanParens 0 a = some 0) (hb : scanParens 0 b = some 0) :
    scanParens 0 (a ++ b) = some 0 := by
  rw [scanParens_append a b 0 0 ha]
  exact hb

/-- OMML `ST_LimLoc` values on `m:naryPr/m:limLoc/@m:val` (default `"undOvr"`). -/
def isValidOmmlLimLoc (s : String) : Bool :=
  ["undOvr", "subSup"].contains s

def effectiveOmmlLimLoc : Option String → String
  | none => "undOvr"
  | some "" => "undOvr"
  | some s => s

theorem limLoc_default_undOvr : effectiveOmmlLimLoc none = "undOvr" := rfl

/-- OMML matrix vertical alignment default (`m:mPr/m:baseJc/@m:val` defaults to `"center"`). -/
def effectiveMatrixAlign : Option String → String
  | none => "center"
  | some "" => "center"
  | some s => s

end OfficeFormatFacts.MathEquations
