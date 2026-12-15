/-
  PDF cross-reference resolution, incremental updates, and PDF version validation.
  Facts: ISO 32000-1 / 32000-2 §7.5 (file structure, cross-reference table, incremental updates).
-/
namespace OfficeFormatFacts.PdfSyntaxXref

/-- Look up an object's byte offset in a single cross-reference revision table. -/
def lookupXrefRevision (rev : List (Nat × Nat)) (objNum : Nat) : Option Nat :=
  (rev.find? (·.1 == objNum)).map (·.2)

/-- Resolve an indirect object's byte offset across chronological incremental-update revisions;
    later revisions override earlier ones. -/
def resolveXrefOffset (revisions : List (List (Nat × Nat))) (objNum : Nat) : Option Nat :=
  revisions.foldl (fun acc rev => lookupXrefRevision rev objNum <|> acc) none

theorem later_revision_overrides
    (earlier : List (List (Nat × Nat))) (later : List (Nat × Nat))
    (objNum off : Nat) (h : lookupXrefRevision later objNum = some off) :
    resolveXrefOffset (earlier ++ [later]) objNum = some off := by
  simp [resolveXrefOffset, List.foldl_append, h]

theorem earlier_revision_preserved_when_absent
    (earlier : List (List (Nat × Nat))) (later : List (Nat × Nat))
    (objNum : Nat) (h : lookupXrefRevision later objNum = none) :
    resolveXrefOffset (earlier ++ [later]) objNum = resolveXrefOffset earlier objNum := by
  simp [resolveXrefOffset, List.foldl_append, h]

theorem later_revision_overrides_example :
    resolveXrefOffset [[(1, 100), (2, 200)], [(1, 350)]] 1 = some 350 := rfl

/-- Validate a PDF `(major, minor)` version: `1.0`..`1.7` or `2.0`. -/
def isValidPdfVersion (major minor : Nat) : Bool :=
  (major == 1 && minor <= 7) || (major == 2 && minor == 0)

theorem pdf_20_valid : isValidPdfVersion 2 0 = true := rfl
theorem pdf_17_valid : isValidPdfVersion 1 7 = true := rfl
theorem pdf_18_invalid : isValidPdfVersion 1 8 = false := rfl
theorem pdf_21_invalid : isValidPdfVersion 2 1 = false := rfl

/-- Cross-reference entry status `"f"` denotes a free (unallocated) object entry. -/
def isFreeXrefEntry (status : String) : Bool :=
  status == "f"

theorem free_xref_entry_f : isFreeXrefEntry "f" = true := rfl
theorem inuse_xref_entry_n : isFreeXrefEntry "n" = false := rfl

end OfficeFormatFacts.PdfSyntaxXref
