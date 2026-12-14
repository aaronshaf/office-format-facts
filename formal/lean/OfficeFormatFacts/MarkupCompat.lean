/-
  Markup Compatibility AlternateContent branch selection and ODF foreign/frame fallbacks.
  Facts: facts/mce-compat.json, facts/odf-foreign-fallback.json
-/
namespace OfficeFormatFacts.MarkupCompat

def choiceMatches (supported reqs : List String) : Bool :=
  reqs.all (fun r => supported.contains r)

theorem empty_reqs_always_matches (sup : List String) :
    choiceMatches sup [] = true := rfl

def selectAlternateBranch (supported : List String) :
    List (List String × String) → Option String → Option String
  | [], fb => fb
  | (reqs, body) :: rest, fb =>
    if choiceMatches supported reqs then some body
    else selectAlternateBranch supported rest fb

theorem fallback_when_no_choices (sup : List String) (fb : Option String) :
    selectAlternateBranch sup [] fb = fb := rfl

theorem first_matching_choice_wins
    (sup reqs : List String) (body : String)
    (rest : List (List String × String)) (fb : Option String)
    (h : choiceMatches sup reqs = true) :
    selectAlternateBranch sup ((reqs, body) :: rest) fb = some body := by
  simp [selectAlternateBranch, h]

def odfProcessContentEffective (inTextContext : Bool) : Option Bool → Bool
  | some b => b
  | none => inTextContext

theorem odfProcessContent_explicit_false (ctx : Bool) :
    odfProcessContentEffective ctx (some false) = false := rfl

theorem odfProcessContent_text_default :
    odfProcessContentEffective true none = true := rfl

def selectFirstSupportedFrameAux (idx : Nat) (supported : List String) : List String → Option Nat
  | [] => none
  | kind :: rest =>
    if supported.contains kind then some idx
    else selectFirstSupportedFrameAux (idx + 1) supported rest

def selectFirstSupportedFrame (supported children : List String) : Option Nat :=
  selectFirstSupportedFrameAux 0 supported children

theorem selectFirstSupportedFrameAux_bounds (idx : Nat) (sup children : List String) (k : Nat)
    (h : selectFirstSupportedFrameAux idx sup children = some k) :
    idx ≤ k ∧ k < idx + children.length := by
  induction children generalizing idx with
  | nil => simp [selectFirstSupportedFrameAux] at h
  | cons c rest ih =>
    simp only [selectFirstSupportedFrameAux] at h
    split at h
    · cases h
      simp [List.length]
    · obtain ⟨h1, h2⟩ := ih (idx + 1) h
      simp only [List.length_cons]
      omega

theorem selectFirstSupportedFrame_lt (sup children : List String) (k : Nat)
    (h : selectFirstSupportedFrame sup children = some k) :
    k < children.length := by
  simpa using (selectFirstSupportedFrameAux_bounds 0 sup children k h).2

def mustUnderstandAborts (understood activeMustUnderstand _unselectedMustUnderstand : List String) : Bool :=
  activeMustUnderstand.any (fun ns => !understood.contains ns)

theorem mustUnderstand_unselected_exempt (u unsel : List String) :
    mustUnderstandAborts u [] unsel = false := rfl

theorem mustUnderstand_unknown_active_aborts
    (u : List String) (ns : String) (unsel : List String)
    (h : u.contains ns = false) :
    mustUnderstandAborts u [ns] unsel = true := by
  simp only [mustUnderstandAborts, List.any_cons, List.any_nil, Bool.or_false, h, Bool.not_false]

def processContentMatches (ignorable patterns : List String) (elemPrefix elemLocal : String) : Bool :=
  ignorable.contains elemPrefix &&
    (patterns.contains (elemPrefix ++ ":*") || patterns.contains (elemPrefix ++ ":" ++ elemLocal))

theorem processContent_requires_non_ignorable_false (pats : List String) (p l : String) :
    processContentMatches [] pats p l = false := by
  simp [processContentMatches]

theorem processContent_wildcard_matches
    (ign : List String) (p l : String) (h : ign.contains p = true) :
    processContentMatches ign [p ++ ":*"] p l = true := by
  simp only [processContentMatches, h, List.contains_cons, beq_self_eq_true, Bool.true_or, Bool.and_self]

end OfficeFormatFacts.MarkupCompat
