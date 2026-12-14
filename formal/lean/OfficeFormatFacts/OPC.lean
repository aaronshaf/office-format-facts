/-
  OPC packaging checks for viewers (CC0). Facts: facts/opc-packaging.json
-/
namespace OfficeFormatFacts.OPC

def isAbsolutePartName (name : String) : Bool :=
  name.length > 0 && name.front == '/'

def segments (name : String) : List String :=
  if name.startsWith "/" then (name.drop 1).splitOn "/" else name.splitOn "/"

def validSegment (seg : String) : Bool :=
  seg.length > 0 && seg != ".." && seg != "."

def joinPath (segs : List String) : String :=
  match segs with
  | [] => "/"
  | ss => "/" ++ String.intercalate "/" ss

def isValidPartName (name : String) : Bool :=
  isAbsolutePartName name &&
  (segments name).all validSegment &&
  !(name.length > 1 && name.back == '/')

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

example : isValidPartName "/word/document.xml" := by native_decide
example : ¬ isValidPartName "/word//document.xml" := by native_decide
example : ¬ isValidPartName "/word/" := by native_decide

end OfficeFormatFacts.OPC