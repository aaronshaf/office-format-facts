/-
  Wordprocessing legacy ffData controls, SDT locking, ODF form checkbox/text state resolution.
  Facts: facts/wml-forms-controls.json, facts/odf-forms-controls.json
-/
namespace OfficeFormatFacts.FormControls

def SDT_LOCK_MODE_COUNT : Nat := 4

def resolveCheckbox (checked? default? : Option Bool) : Bool :=
  (checked? <|> default?).getD false

theorem checkbox_checked_overrides_default (c d : Bool) :
    resolveCheckbox (some c) (some d) = c := rfl

theorem checkbox_both_omitted_false :
    resolveCheckbox none none = false := rfl

def resolveOdfCheckboxState (tristate : Bool) (currentState? defaultState? : Option String) : String :=
  let raw := (currentState? <|> defaultState?).getD "unchecked"
  if raw == "checked" then "checked"
  else if raw == "unknown" && tristate then "unknown"
  else "unchecked"

theorem odf_checkbox_non_tristate_unknown_unchecked (cs ds : Option String) :
    resolveOdfCheckboxState false cs ds ≠ "unknown" := by
  unfold resolveOdfCheckboxState
  dsimp
  simp only [Bool.and_false, Bool.false_eq_true, ↓reduceIte]
  split <;> decide

def resolveDropdownEntry (entries : List String) (resultIdx? defaultIdx? : Option Nat) : Option String :=
  entries[(resultIdx? <|> defaultIdx?).getD 0]?

theorem dropdown_result_overrides_default (entries : List String) (r d : Nat) :
    resolveDropdownEntry entries (some r) (some d) = entries[r]? := rfl

theorem dropdown_oob_none (entries : List String) (idx : Nat) (h : entries.length ≤ idx) :
    resolveDropdownEntry entries (some idx) none = none :=
  List.getElem?_eq_none h

def sdtContentEditable (lockMode? : Option String) : Bool :=
  match lockMode? with
  | some "contentLocked"    => false
  | some "sdtContentLocked" => false
  | _                       => true

def sdtDeletable (lockMode? : Option String) : Bool :=
  match lockMode? with
  | some "sdtLocked"        => false
  | some "sdtContentLocked" => false
  | _                       => true

theorem sdtLocked_still_editable :
    sdtContentEditable (some "sdtLocked") = true := rfl

theorem contentLocked_still_deletable :
    sdtDeletable (some "contentLocked") = true := rfl

def truncateTextInput (s : String) (maxLen? : Option Nat) : String :=
  match maxLen? with
  | none   => s
  | some 0 => s
  | some n => (s.take n).toString

theorem truncate_zero_unbounded (s : String) :
    truncateTextInput s (some 0) = s := rfl

def resolveTextControlValue (currentVal? defaultVal? : Option String) : String :=
  (currentVal? <|> defaultVal?).getD ""

end OfficeFormatFacts.FormControls
