/-
  OOXML ↔ ODF mapping core (CC0). Facts: facts/wml-paragraph-run.json, mappings/run-formatting.json
-/
namespace OfficeFormatFacts.Mapping

structure Fmt where
  bold   : Bool
  italic : Bool
  sizeHp : Nat
deriving DecidableEq, Repr

structure Span where
  fmt  : Fmt
  text : String
deriving DecidableEq, Repr

abbrev Para := List Span

structure WRPr where
  b  : Option Bool := none
  i  : Option Bool := none
  sz : Option Nat  := none
deriving DecidableEq, Repr, Inhabited

structure WRun where
  pStyle : WRPr
  cStyle : WRPr
  direct : WRPr
  text   : String
deriving DecidableEq, Repr

abbrev WPara := List WRun

def toggle (fromPara fromChar : Option Bool) : Bool :=
  xor (fromPara.getD false) (fromChar.getD false)

def resolveRun (docDefaultHp : Nat) (r : WRun) : Span :=
  { fmt :=
      { bold   := r.direct.b.getD (toggle r.pStyle.b r.cStyle.b)
        italic := r.direct.i.getD (toggle r.pStyle.i r.cStyle.i)
        sizeHp := r.direct.sz.getD (r.cStyle.sz.getD (r.pStyle.sz.getD docDefaultHp)) }
    text := r.text }

def wordToNeutral (dflt : Nat) (p : WPara) : Para := p.map (resolveRun dflt)

def neutralToWord (p : Para) : WPara :=
  p.map fun s => { pStyle := {}, cStyle := {},
                   direct := { b := some s.fmt.bold, i := some s.fmt.italic, sz := some s.fmt.sizeHp },
                   text := s.text }

inductive Weight | normal | bold | numeric (n : Nat)
deriving DecidableEq, Repr
inductive FStyle | normal | italic | oblique
deriving DecidableEq, Repr

structure TextProps where
  weight : Option Weight := none
  style  : Option FStyle := none
  sizeHp : Option Nat    := none
deriving DecidableEq, Repr

structure OSpan where
  props : TextProps
  text  : String
deriving DecidableEq, Repr

abbrev OPara := List OSpan

def weightIsBold : Weight → Bool
  | .normal => false | .bold => true | .numeric n => n ≥ 600

def styleIsItalic : FStyle → Bool
  | .normal => false | .italic | .oblique => true

def odfToNeutral (dflt : Nat) (p : OPara) : Para :=
  p.map fun s =>
    { fmt := { bold := (s.props.weight.map weightIsBold).getD false
               italic := (s.props.style.map styleIsItalic).getD false
               sizeHp := s.props.sizeHp.getD dflt }
      text := s.text }

def neutralToOdf (p : Para) : OPara :=
  p.map fun s =>
    { props := { weight := some (if s.fmt.bold then .bold else .normal)
                 style := some (if s.fmt.italic then .italic else .normal)
                 sizeHp := some s.fmt.sizeHp }
      text := s.text }

def wordToOdf (dflt : Nat) (p : WPara) : OPara := neutralToOdf (wordToNeutral dflt p)

theorem odf_roundtrip (d : Nat) (p : Para) : odfToNeutral d (neutralToOdf p) = p := by
  induction p with
  | nil => rfl
  | cons s rest ih =>
    simp only [neutralToOdf, odfToNeutral, List.map_cons] at *
    rw [ih]
    cases s with
    | mk f t => cases f with
      | mk b i z => cases b <;> cases i <;> rfl

theorem word_roundtrip (d : Nat) (p : Para) : wordToNeutral d (neutralToWord p) = p := by
  induction p with
  | nil => rfl
  | cons s rest ih =>
    simp only [neutralToWord, wordToNeutral, List.map_cons] at *
    rw [ih]
    rfl

theorem mapping_preserves_formatting (d : Nat) (p : WPara) :
    odfToNeutral d (wordToOdf d p) = wordToNeutral d p := by
  unfold wordToOdf; exact odf_roundtrip d _

theorem mapping_preserves_text (d : Nat) (p : WPara) :
    (wordToOdf d p).map (·.text) = p.map (·.text) := by
  simp [wordToOdf, neutralToOdf, wordToNeutral, resolveRun, List.map_map, Function.comp_def]

theorem direct_wins (d : Nat) (r : WRun) (v : Bool) (h : r.direct.b = some v) :
    (resolveRun d r).fmt.bold = v := by
  simp [resolveRun, h]

example : (resolveRun 22 { pStyle := {b := some true}, cStyle := {b := some true}, direct := {}, text := "x" }).fmt.bold = false := by decide
example : (resolveRun 22 { pStyle := {b := some true}, cStyle := {}, direct := {}, text := "x" }).fmt.bold = true := by decide

end OfficeFormatFacts.Mapping