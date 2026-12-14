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

def resolveChain.go (st : StyleTable) : Nat → List String → String → Option WRPr
  | 0, _, _ => none
  | fuel + 1, visited, sid =>
    if visited.contains sid then none
    else match lookup st sid with
    | none => some default
    | some node =>
      match node.basedOn with
      | none => some node.props
      | some pid =>
        match resolveChain.go st fuel (sid :: visited) pid with
        | none => none
        | some parent => some (mergeWRPr parent node.props)

/-- Fuel-bounded style chain resolution (`st.length + 1` steps: one per style plus one
for a missing terminal ancestor); cycles return `default`. -/
def resolveChain (st : StyleTable) (id : String) : WRPr :=
  match resolveChain.go st (st.length + 1) [] id with
  | none => default
  | some w => w

def cycleStyleTable : StyleTable :=
  [("A", { basedOn := some "B", props := { b := some true } }),
   ("B", { basedOn := some "A", props := { b := some true } })]

theorem basedOn_two_cycle_bold_false : (resolveChain cycleStyleTable "A").b.getD false = false := by
  native_decide

/-- A missing ancestor contributes nothing; the child's own properties still apply. -/
theorem basedOn_missing_parent_keeps_child :
    (resolveChain [("A", { basedOn := some "Z", props := { b := some true } })] "A").b = some true := by
  native_decide

theorem toggle_cancels : toggle (some true) (some true) = false := by
  simp [toggle]

theorem toggle_single_para : toggle (some true) none = true := by
  simp [toggle]

theorem direct_overrides_toggle (dflt : Nat) (r : WRun) (v : Bool) (h : r.direct.b = some v) :
    (resolveRun dflt r).fmt.bold = v := by
  simp [resolveRun, h]

end OfficeFormatFacts.StyleResolution