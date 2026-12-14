/-
  Style resolution and toggle rules (CC0). Facts: facts/style-resolution.json
-/
import OfficeFormatFacts.Mapping

namespace OfficeFormatFacts.StyleResolution

open OfficeFormatFacts.Mapping

structure StyleNode where
  basedOn : Option String
  props    : WRPr
deriving Repr

abbrev StyleTable := List (String × StyleNode)

def lookup (st : StyleTable) (id : String) : Option StyleNode :=
  st.find? (·.1 == id) |>.map (·.2)

def mergeWRPr (lower upper : WRPr) : WRPr :=
  { b := upper.b <|> lower.b
    i := upper.i <|> lower.i
    sz := upper.sz <|> lower.sz }

partial def chainProps (st : StyleTable) (id : String) (visited : List String := []) : WRPr :=
  if visited.contains id then default
  else match lookup st id with
  | none => default
  | some node =>
    let parent :=
      match node.basedOn with
      | none => default
      | some pid => chainProps st pid (id :: visited)
    mergeWRPr parent node.props

theorem toggle_cancels : toggle (some true) (some true) = false := by
  simp [toggle]

theorem toggle_single_para : toggle (some true) none = true := by
  simp [toggle]

theorem direct_overrides_toggle (dflt : Nat) (r : WRun) (v : Bool) (h : r.direct.b = some v) :
    (resolveRun dflt r).fmt.bold = v := by
  simp [resolveRun, h]

end OfficeFormatFacts.StyleResolution