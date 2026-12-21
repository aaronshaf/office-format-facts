/-
  Structurally recursive `String` helpers that the kernel can evaluate.
  `String.startsWith`, `String.splitOn` and `String.takeWhile` are built on
  well-founded recursion / `Substring` and do not reduce under `decide`, so
  definitions used by kernel-checked proofs use these equivalents instead.
  Each is extensionally equal to its `String` counterpart for the arguments used here.
-/
namespace OfficeFormatFacts.KernelStrings

/-- Equivalent to `String.startsWith s pre`. -/
def startsWithK (s pre : String) : Bool :=
  pre.toList.isPrefixOf s.toList

/-- Equivalent to `String.splitOn s (String.singleton c)` for a single-character separator. -/
def splitCharAux (c : Char) : List Char → List Char → List (List Char)
  | [], acc => [acc.reverse]
  | x :: xs, acc =>
    if x == c then acc.reverse :: splitCharAux c xs []
    else splitCharAux c xs (x :: acc)

def splitOnCharK (c : Char) (s : String) : List String :=
  (splitCharAux c s.toList []).map String.ofList

/-- Equivalent to `String.takeWhile s p`. -/
def takeWhileK (s : String) (p : Char → Bool) : String :=
  String.ofList (s.toList.takeWhile p)

/-- Equivalent to `String.toLower` (per-character `Char.toLower`). -/
def toLowerK (s : String) : String :=
  String.ofList (s.toList.map Char.toLower)

end OfficeFormatFacts.KernelStrings
