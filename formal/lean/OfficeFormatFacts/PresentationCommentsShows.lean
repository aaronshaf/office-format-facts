/-
  Presentation slide comment author lookup by ID, custom show slide filtering,
  show mode/loop resolution, and 1-based slide range clamping.
  Facts: facts/pml-comments-shows.json, facts/odf-presentation-comments-shows.json
-/
namespace OfficeFormatFacts.PresentationCommentsShows

def SHOW_MODE_COUNT : Nat := 3
def DEFAULT_KIOSK_RESTART_MS : Nat := 300000

def lookupCommentAuthor (authors : List (Nat × String)) (authorId : Nat) : Option String :=
  match authors.find? (fun p => p.1 == authorId) with
  | some p => some p.2
  | none => none

theorem lookup_by_id_not_index :
    lookupCommentAuthor [(5, "Ada"), (9, "Lin")] 9 = some "Lin" := rfl

theorem lookup_missing_none :
    lookupCommentAuthor [(5, "Ada")] 0 = none := rfl

def filterCustomShow (deck showRefs : List String) : List String :=
  showRefs.filter (fun s => deck.contains s)

theorem filterCustomShow_len_le (deck showRefs : List String) :
    (filterCustomShow deck showRefs).length ≤ showRefs.length := by
  simp [filterCustomShow]
  exact List.length_filter_le _ _

def resolveShowMode (_present browse kiosk : Bool) : String :=
  if kiosk then "kiosk"
  else if browse then "browse"
  else "present"

theorem show_mode_default_present :
    resolveShowMode false false false = "present" := rfl

def resolveShowLoop (loopAttr? : Option Bool) (mode : String) : Bool :=
  (mode == "kiosk") || loopAttr?.getD false

theorem kiosk_forces_loop (b? : Option Bool) :
    resolveShowLoop b? "kiosk" = true := rfl

def resolveSlideRange (total : Nat) (st? end? : Option Nat) : List Nat :=
  if total == 0 then []
  else
    let s := max 1 (st?.getD 1)
    let e := min total (end?.getD total)
    if s > e then []
    else (List.range (e - s + 1)).map (fun i => s + i)

theorem slide_range_len_le (total : Nat) (st? end? : Option Nat) :
    (resolveSlideRange total st? end?).length ≤ total := by
  unfold resolveSlideRange
  dsimp only
  by_cases h0 : total == 0
  · simp [h0]
  · simp only [h0, Bool.false_eq_true, ↓reduceIte]
    by_cases hgt : max 1 (st?.getD 1) > min total (end?.getD total)
    · simp [hgt]
    · simp only [hgt, ↓reduceIte, List.length_map, List.length_range]
      omega

theorem slide_range_inverted_empty :
    resolveSlideRange 5 (some 4) (some 2) = [] := by decide

end OfficeFormatFacts.PresentationCommentsShows
