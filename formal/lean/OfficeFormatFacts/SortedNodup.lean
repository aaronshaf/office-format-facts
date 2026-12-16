/-
  Kernel-checkable uniqueness for string lists via an O(n) adjacent check.
  A list whose adjacent elements are strictly increasing is duplicate-free;
  checking that adjacency with `decide` avoids the O(n²) `eraseDups` route.
-/
namespace OfficeFormatFacts.SortedNodup

/-- `true` iff every adjacent pair is strictly increasing (`a < b`). -/
def isStrictlySorted : List String → Bool
  | a :: b :: rest => decide (a < b) && isStrictlySorted (b :: rest)
  | _ => true

theorem tail_sorted : ∀ (a : String) (t : List String),
    isStrictlySorted (a :: t) = true → isStrictlySorted t = true
  | _, [], _ => rfl
  | _, b :: t, h => by
    simp only [isStrictlySorted, Bool.and_eq_true] at h
    exact h.2

theorem head_lt_of_sorted : ∀ (a : String) (t : List String),
    isStrictlySorted (a :: t) = true → ∀ x ∈ t, a < x
  | _, [], _, _, hx => nomatch hx
  | a, b :: t, h, x, hx => by
    simp only [isStrictlySorted, Bool.and_eq_true, decide_eq_true_eq] at h
    rcases List.mem_cons.mp hx with rfl | hmem
    · exact h.1
    · exact String.lt_trans h.1 (head_lt_of_sorted b t h.2 x hmem)

theorem sorted_pairwise : ∀ (l : List String),
    isStrictlySorted l = true → l.Pairwise (· < ·)
  | [], _ => List.Pairwise.nil
  | a :: t, h =>
    List.Pairwise.cons (head_lt_of_sorted a t h) (sorted_pairwise t (tail_sorted a t h))

/-- Strictly sorted (adjacent-checked) lists have no duplicates. -/
theorem strictly_sorted_implies_nodup (l : List String)
    (h : isStrictlySorted l = true) : l.Nodup :=
  (sorted_pairwise l h).imp (fun hlt => String.ne_of_lt hlt)

end OfficeFormatFacts.SortedNodup
