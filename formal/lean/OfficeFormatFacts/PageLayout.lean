/-
  Page geometry and header/footer slot rules (CC0). Facts: facts/wml-sections-pages.json, facts/odf-page-layout.json
-/
namespace OfficeFormatFacts.PageLayout

structure PageBox where
  widthTwips   : Nat
  heightTwips  : Nat
  marginLeft   : Nat
  marginRight  : Nat
  marginTop    : Nat
  marginBottom : Nat
deriving DecidableEq, Repr

def contentWidth (b : PageBox) : Nat :=
  b.widthTwips - (b.marginLeft + b.marginRight)

def contentHeight (b : PageBox) : Nat :=
  b.heightTwips - (b.marginTop + b.marginBottom)

def validMargins (b : PageBox) : Bool :=
  b.marginLeft + b.marginRight < b.widthTwips &&
  b.marginTop + b.marginBottom < b.heightTwips

theorem validMargins_positive_box (b : PageBox) (h : validMargins b = true) :
    contentWidth b > 0 ∧ contentHeight b > 0 := by
  simp only [validMargins, Bool.and_eq_true, decide_eq_true_eq] at h
  unfold contentWidth contentHeight
  omega

inductive HeaderSlot | first | even | default
deriving DecidableEq, Repr

def headerSlotName : HeaderSlot → String
  | .first => "first"
  | .even => "even"
  | .default => "default"

def selectHeaderSlot (evenAndOdd titlePg isFirstPage isEvenPage : Bool) : HeaderSlot :=
  if titlePg && isFirstPage then .first
  else if evenAndOdd && isEvenPage then .even
  else .default

structure SectionHeaderDefs where
  hasFirst   : Bool := false
  hasEven    : Bool := false
  hasDefault : Bool := false
deriving DecidableEq, Repr

def sectionHasSlot (s : SectionHeaderDefs) : HeaderSlot → Bool
  | .first => s.hasFirst
  | .even => s.hasEven
  | .default => s.hasDefault

def resolveSectionHeaderAux (sections : List SectionHeaderDefs) (slot : HeaderSlot) : Nat → Option Nat
  | 0 =>
    match sections[0]? with
    | some s => if sectionHasSlot s slot then some 0 else none
    | none => none
  | n + 1 =>
    match sections[n + 1]? with
    | some s => if sectionHasSlot s slot then some (n + 1) else resolveSectionHeaderAux sections slot n
    | none => resolveSectionHeaderAux sections slot n

def resolveSectionHeader (sections : List SectionHeaderDefs) (secIdx : Nat) (slot : HeaderSlot) : Option Nat :=
  if sections.isEmpty then none
  else resolveSectionHeaderAux sections slot (min secIdx (sections.length - 1))

theorem titlePg_first_selects_first (evenAndOdd isEven : Bool) :
    selectHeaderSlot evenAndOdd true true isEven = .first := rfl

theorem no_evenAndOdd_never_selects_even (titlePg isFirst isEven : Bool) :
    selectHeaderSlot false titlePg isFirst isEven ≠ .even := by
  cases titlePg <;> cases isFirst <;> cases isEven <;> decide

theorem inherit_from_previous_section :
    resolveSectionHeader [{ hasDefault := true }, { hasFirst := true }] 1 .default = some 0 := rfl

end OfficeFormatFacts.PageLayout
