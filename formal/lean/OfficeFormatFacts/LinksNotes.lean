/-
  Hyperlinks, bookmarks, and footnote/endnote filtering and restart rules (CC0).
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

end OfficeFormatFacts.LinksNotes
