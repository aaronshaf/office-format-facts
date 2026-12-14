/-
  Settings, compatibility mode, zoom clamping, and full docDefaults style cascade.
  Facts: facts/wml-settings-metadata.json, facts/odf-settings-metadata.json
-/
namespace OfficeFormatFacts.SettingsMetadata

def resolveCascadeWithDefaults
    (direct runStyle paraStyle tblStyle docDefault : Option String) : Option String :=
  direct.orElse fun _ =>
    runStyle.orElse fun _ =>
      paraStyle.orElse fun _ =>
        tblStyle.orElse fun _ => docDefault

theorem direct_always_wins_cascade
    (d : String) (rs ps ts dd : Option String) :
    resolveCascadeWithDefaults (some d) rs ps ts dd = some d := rfl

theorem docDefault_applies_when_unset (dd : Option String) :
    resolveCascadeWithDefaults none none none none dd = dd := rfl

def effectiveTabStopDefault : Option Nat → Nat
  | some n => if n > 0 then n else 720
  | none => 720

theorem effectiveTabStopDefault_pos (x : Option Nat) :
    effectiveTabStopDefault x > 0 := by
  cases x with
  | none => decide
  | some n =>
    simp only [effectiveTabStopDefault]
    split <;> omega

def compatModeAtLeast15 (mode : Nat) : Bool :=
  mode ≥ 15

theorem compat15_modern (m : Nat) (h : m ≥ 15) :
    compatModeAtLeast15 m = true := by
  unfold compatModeAtLeast15
  simp [h]

def zoomPercentClamped (z : Nat) : Nat :=
  (z.max 10).min 500

theorem zoomPercent_bounds (z : Nat) :
    10 ≤ zoomPercentClamped z ∧ zoomPercentClamped z ≤ 500 := by
  unfold zoomPercentClamped
  exact ⟨Nat.le_min.mpr ⟨Nat.le_max_right z 10, by decide⟩, Nat.min_le_right _ _⟩

/-- ECMA-376 `ST_View` values on `w:settings/w:view/@w:val`. -/
def isValidViewMode (v : String) : Bool :=
  ["none", "print", "outline", "masterPages", "normal", "web"].contains v

theorem viewMode_print_valid : isValidViewMode "print" = true := by native_decide

/-- `w:trackRevisions` defaults to `false` when omitted in `word/settings.xml`. -/
def effectiveTrackRevisions : Option Bool → Bool
  | none => false
  | some b => b

theorem trackRevisions_default_false : effectiveTrackRevisions none = false := rfl

end OfficeFormatFacts.SettingsMetadata
