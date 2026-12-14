/-
  Tracked revision filtering modes and comment range balance helpers.
  Facts: facts/wml-revisions-comments.json, facts/odf-revisions-comments.json
-/
namespace OfficeFormatFacts.RevisionsComments

inductive RevisionMode | final | original | allMarkup
deriving DecidableEq, Repr

inductive RevisionPiece
  | plain (s : String)
  | ins (s : String)
  | del (s : String)
deriving DecidableEq, Repr

def renderPiece (mode : RevisionMode) : RevisionPiece → String
  | .plain s => s
  | .ins s   => match mode with | .final | .allMarkup => s | .original => ""
  | .del s   => match mode with | .original | .allMarkup => s | .final => ""

def renderRevisions (mode : RevisionMode) (pieces : List RevisionPiece) : String :=
  pieces.foldl (fun acc p => acc ++ renderPiece mode p) ""

theorem final_drops_del (s : String) :
    renderRevisions .final [.del s] = "" := by
  simp [renderRevisions, renderPiece]

theorem original_drops_ins (s : String) :
    renderRevisions .original [.ins s] = "" := by
  simp [renderRevisions, renderPiece]

theorem final_keeps_ins (s : String) :
    renderRevisions .final [.ins s] = s := by
  simp [renderRevisions, renderPiece]

theorem plain_preserved_all_modes (m : RevisionMode) (s : String) :
    renderRevisions m [.plain s] = s := by
  cases m <;> simp [renderRevisions, renderPiece]

def commentRangeBalanced (starts ends : List Nat) (cid : Nat) : Bool :=
  starts.contains cid && ends.contains cid

theorem commentRange_needs_both (starts ends : List Nat) (cid : Nat)
    (h : commentRangeBalanced starts ends cid = true) :
    starts.contains cid = true ∧ ends.contains cid = true := by
  simpa [commentRangeBalanced, Bool.and_eq_true] using h

/-- ODF `text:tracked-changes/@text:track-changes` defaults to `true` when omitted. -/
def odfTrackChangesActive (trackAttr : Option Bool) : Bool :=
  trackAttr.getD true

theorem odfTrackChanges_default_true : odfTrackChangesActive none = true := rfl

/-- Modern comment resolution (`w15:done` / `loext:resolved`) defaults to `false`. -/
def commentThreadResolved (doneAttr : Option Bool) : Bool :=
  doneAttr.getD false

/-- Visibility of `ins`/`del`/`moveFrom`/`moveTo` revision wrappers across view modes. -/
def revisionChangeVisible (mode : String) (kind : String) : Bool :=
  match mode with
  | "allMarkup" => true
  | "final" => kind == "ins" || kind == "moveTo"
  | "original" => kind == "del" || kind == "moveFrom"
  | _ => false

theorem move_pair_opposite_final :
    revisionChangeVisible "final" "moveTo" = true ∧
    revisionChangeVisible "final" "moveFrom" = false := by
  decide

end OfficeFormatFacts.RevisionsComments
