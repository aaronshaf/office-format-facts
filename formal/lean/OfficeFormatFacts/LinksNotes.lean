/-
  Hyperlinks, bookmarks, and footnote/endnote filtering and restart rules.
  Facts: facts/wml-links-notes.json, facts/odf-links-notes.json
-/
namespace OfficeFormatFacts.LinksNotes

def resolveHyperlink (relTarget? anchor? : Option String) : Option String :=
  match relTarget?, anchor? with
  | some t, some a => some (t ++ "#" ++ a)
  | some t, none => some t
  | none, some a => some ("#" ++ a)
  | none, none => none

def isInternalBookmark (name : String) : Bool :=
  name.startsWith "_"

def isRealNote (noteType? : Option String) : Bool :=
  match noteType? with
  | some "separator" => false
  | some "continuationSeparator" => false
  | some "continuationNotice" => false
  | _ => true

inductive NoteRestart | continuous | eachSect | eachPage
deriving DecidableEq, Repr

def noteRestartFromStr : String → Option NoteRestart
  | "continuous" => some .continuous
  | "eachSect" => some .eachSect
  | "eachPage" => some .eachPage
  | _ => none

def nextNoteNumber (restart : NoteRestart) (newPage newSect : Bool) (startAt current : Nat) : Nat :=
  match restart with
  | .continuous => current + 1
  | .eachSect => if newSect then startAt else current + 1
  | .eachPage => if newPage || newSect then startAt else current + 1

theorem special_separator_not_real : isRealNote (some "separator") = false := rfl

theorem continuous_never_resets (p s : Bool) (start cur : Nat) :
    nextNoteNumber .continuous p s start cur = cur + 1 := rfl

theorem eachPage_resets_on_newPage (s : Bool) (start cur : Nat) :
    nextNoteNumber .eachPage true s start cur = start := rfl

theorem hyperlink_target_and_anchor :
    resolveHyperlink (some "https://example.org/docs") (some "Sec1") = some "https://example.org/docs#Sec1" := rfl

/-- Map ODF `text:start-numbering-at` to WordprocessingML `w:numRestart`. -/
def odfNoteRestartToWml : String → Option String
  | "document" => some "continuous"
  | "chapter"  => some "eachSect"
  | "page"     => some "eachPage"
  | _          => none

theorem odf_chapter_to_eachSect : odfNoteRestartToWml "chapter" = some "eachSect" := rfl

/-- Custom footnote/endnote mark (`w:customMarkFollows` / `text:label`) bypasses auto-numbering. -/
def noteUsesCustomMark (customMark? : Option String) : Bool :=
  match customMark? with
  | some s => !s.isEmpty
  | none => false

/-- Valid ECMA-376 `ST_FtnPos` footnote placement values. -/
def isValidFootnotePos (pos : String) : Bool :=
  ["pageBottom", "beneathText", "sectEnd", "docEnd"].contains pos

theorem ftnPos_beneathText_valid : isValidFootnotePos "beneathText" = true := by native_decide

/-- ECMA-376 Part 1 §17.3.2.42 & §17.11.13: superscript `<w:footnoteRef/>` scales relative to
    the footnote run's resolved half-points (`noteRunHps`, 65% in milli-points: `hps * 500 * 65 / 100`). -/
def footnoteSuperscriptMilliPt (noteRunHps : Nat) : Nat :=
  (noteRunHps * 500 * 65) / 100

theorem footnote_8pt_superscript_is_5200_milliPt :
    footnoteSuperscriptMilliPt 16 = 5200 := rfl

end OfficeFormatFacts.LinksNotes
