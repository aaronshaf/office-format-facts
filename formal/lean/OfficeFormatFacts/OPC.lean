/-
  OPC packaging checks for viewers. Facts: facts/opc-packaging.json
-/
import OfficeFormatFacts.KernelStrings

namespace OfficeFormatFacts.OPC

open OfficeFormatFacts.KernelStrings

def isAbsolutePartName (name : String) : Bool :=
  name.length > 0 && name.front == '/'

def segments (name : String) : List String :=
  if startsWithK name "/" then splitOnCharK '/' (name.drop 1).toString else splitOnCharK '/' name

def isInvalidPartChar (c : Char) : Bool :=
  c == '\\' || c == '#' || c == '?' || c.isWhitespace || c.toNat < 32 || c.toNat == 127

def isForbiddenHex (a b : Char) : Bool :=
  (a == '2' && (b == 'f' || b == 'F')) ||
  (a == '5' && (b == 'c' || b == 'C'))

def hasForbiddenPctEscape : List Char → Bool
  | '%' :: a :: b :: rest => isForbiddenHex a b || hasForbiddenPctEscape (a :: b :: rest)
  | _ :: rest => hasForbiddenPctEscape rest
  | [] => false

def validSegment (seg : String) : Bool :=
  seg.length > 0 &&
  seg != ".." &&
  seg != "." &&
  seg.toList.getLast? != some '.' &&
  !seg.toList.any isInvalidPartChar &&
  !hasForbiddenPctEscape seg.toList

def joinPath (segs : List String) : String :=
  match segs with
  | [] => "/"
  | ss => "/" ++ String.intercalate "/" ss

def isValidPartName (name : String) : Bool :=
  isAbsolutePartName name &&
  (segments name).all validSegment &&
  !(name.length > 1 && name.toList.getLast? == some '/')

structure ContentTypes where
  defaults : List (String × String)
  overrides : List (String × String)
deriving Repr

structure Relationship where
  id : String
  relType : String
  target : String
  external : Bool := false
deriving DecidableEq, Repr

def uniqueIds (rels : List Relationship) : Bool :=
  let ids := rels.map (·.id)
  ids.length == ids.eraseDups.length

def canonicalPartName (name : String) : String := toLowerK name

def partNamesEquivalent (a b : String) : Bool :=
  canonicalPartName a == canonicalPartName b

def extFromCharsRev : List Char → List Char → Option String
  | [], _ => none
  | '.' :: _, acc => if acc.isEmpty then none else some (String.ofList acc).toLower
  | c :: rest, acc => extFromCharsRev rest (c :: acc)

def partExtension (partName : String) : Option String :=
  match (segments partName).getLast? with
  | none => none
  | some seg => extFromCharsRev seg.toList.reverse []

def lookupOverride (part : String) : List (String × String) → Option String
  | [] => none
  | (p, mime) :: rest =>
    if partNamesEquivalent p part then some mime else lookupOverride part rest

def lookupDefault (ext : String) : List (String × String) → Option String
  | [] => none
  | (e, mime) :: rest =>
    if e.toLower == ext.toLower then some mime else lookupDefault ext rest

def resolveContentType (ct : ContentTypes) (partName : String) : Option String :=
  match lookupOverride partName ct.overrides with
  | some mime => some mime
  | none =>
    match partExtension partName with
    | some ext => lookupDefault ext ct.defaults
    | none => none

theorem partNamesEquivalent_refl (p : String) : partNamesEquivalent p p = true := by
  simp [partNamesEquivalent]

theorem override_beats_default
    (defaults : List (String × String)) (part mime : String) (rest : List (String × String)) :
    resolveContentType { defaults := defaults, overrides := (part, mime) :: rest } part = some mime := by
  simp [resolveContentType, lookupOverride, partNamesEquivalent_refl]

example : partNamesEquivalent "/Word/Document.xml" "/word/document.xml" := by decide
theorem part_names_case_insensitive :
    partNamesEquivalent "/Word/Document.xml" "/word/document.xml" = true := by decide

example : isValidPartName "/word/document.xml" := by decide
example : ¬ isValidPartName "/word//document.xml" := by decide
example : ¬ isValidPartName "/word/" := by decide
example : ¬ isValidPartName "/word/doc." := by decide
example : ¬ isValidPartName "/word/a\\b.xml" := by decide
example : ¬ isValidPartName "/word/a%2Fb.xml" := by decide
example : ¬ isValidPartName "/word/a b.xml" := by decide

end OfficeFormatFacts.OPC