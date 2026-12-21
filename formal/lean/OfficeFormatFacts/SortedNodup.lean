/-
  Kernel-checkable uniqueness for string lists via an O(n) adjacent check.
  A list whose adjacent elements are strictly increasing is duplicate-free;
  checking that adjacency with `decide` avoids the O(n²) `eraseDups` route.

  The order is a structurally recursive lexicographic order on code points rather than
  `String.<`: the library string order no longer reduces efficiently in the kernel.
  Uniqueness only needs *an* irreflexive transitive order, so none of the proofs
  depend on how `String.<` is implemented.
-/
namespace OfficeFormatFacts.SortedNodup

/-- Strict lexicographic order on code-point lists (structurally recursive, kernel-evaluable). -/
def ltChars : List Char → List Char → Bool
  | [], _ :: _ => true
  | a :: as, b :: bs => a.toNat < b.toNat || (a == b && ltChars as bs)
  | _, _ => false

theorem ltChars_irrefl : ∀ l : List Char, ltChars l l = false
  | [] => rfl
  | a :: as => by
    simp [ltChars, ltChars_irrefl as]

theorem ltChars_trans : ∀ (a b c : List Char),
    ltChars a b = true → ltChars b c = true → ltChars a c = true
  | [], [], _ => by intro h1; simp [ltChars] at h1
  | [], _ :: _, [] => by intro _ h2; simp [ltChars] at h2
  | [], _ :: _, _ :: _ => fun _ _ => rfl
  | _ :: _, [], _ => by intro h1; simp [ltChars] at h1
  | _ :: _, _ :: _, [] => by intro _ h2; simp [ltChars] at h2
  | x :: xs, y :: ys, z :: zs => by
    intro h1 h2
    simp only [ltChars, Bool.or_eq_true, decide_eq_true_eq, Bool.and_eq_true, beq_iff_eq] at h1 h2 ⊢
    rcases h1 with h1 | ⟨hxy, h1⟩ <;> rcases h2 with h2 | ⟨hyz, h2⟩
    · exact Or.inl (Nat.lt_trans h1 h2)
    · subst hyz; exact Or.inl h1
    · subst hxy; exact Or.inl h2
    · subst hxy; subst hyz; exact Or.inr ⟨rfl, ltChars_trans xs ys zs h1 h2⟩

def ltStr (a b : String) : Bool := ltChars a.toList b.toList

def isStrictlySorted : List String → Bool
  | a :: b :: rest => ltStr a b && isStrictlySorted (b :: rest)
  | _ => true

theorem ltStr_ne {a b : String} (h : ltStr a b = true) : a ≠ b := by
  intro e; subst e; simp [ltStr, ltChars_irrefl] at h

theorem ltStr_trans {a b c : String} (h1 : ltStr a b = true) (h2 : ltStr b c = true) :
    ltStr a c = true := ltChars_trans _ _ _ h1 h2

theorem tail_sorted : ∀ (a : String) (t : List String),
    isStrictlySorted (a :: t) = true → isStrictlySorted t = true
  | _, [], _ => rfl
  | _, b :: t, h => by
    simp only [isStrictlySorted, Bool.and_eq_true] at h
    exact h.2

theorem head_lt_of_sorted : ∀ (a : String) (t : List String),
    isStrictlySorted (a :: t) = true → ∀ x ∈ t, ltStr a x = true
  | _, [], _, _, hx => nomatch hx
  | a, b :: t, h, x, hx => by
    simp only [isStrictlySorted, Bool.and_eq_true] at h
    rcases List.mem_cons.mp hx with rfl | hmem
    · exact h.1
    · exact ltStr_trans h.1 (head_lt_of_sorted b t h.2 x hmem)

theorem sorted_pairwise : ∀ (l : List String),
    isStrictlySorted l = true → l.Pairwise (fun a b => ltStr a b = true)
  | [], _ => List.Pairwise.nil
  | a :: t, h =>
    List.Pairwise.cons (head_lt_of_sorted a t h) (sorted_pairwise t (tail_sorted a t h))

theorem strictly_sorted_implies_nodup (l : List String)
    (h : isStrictlySorted l = true) : l.Nodup :=
  (sorted_pairwise l h).imp (fun hlt => ltStr_ne hlt)

example : isStrictlySorted ["a","b","ca"] = true := by decide +kernel

end OfficeFormatFacts.SortedNodup
