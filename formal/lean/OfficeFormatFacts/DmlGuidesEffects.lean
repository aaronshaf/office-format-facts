/-
  DrawingML preset guide formula operators, built-in guide values, alpha-modulation
  fixed-point clamping, and SmartArt render-source and point-type classification.
  Facts: facts/dml-preset-guides-effects.json, facts/dml-smartart-diagrams.json
-/
namespace OfficeFormatFacts.DmlGuidesEffects

/-- DrawingML `gdLst` guide operator over `Int`. Division is Euclidean (matching Lean `Int` `/`);
    a zero divisor yields `0`. -/
def evalGuideOp (op : String) (x y z : Int) : Int :=
  match op with
  | "*/" => if z == 0 then 0 else (x * y) / z
  | "+-" => x + y - z
  | "+/" => if z == 0 then 0 else (x + y) / z
  | "?:" => if x > 0 then y else z
  | "abs" => Int.ofNat (Int.natAbs x)
  | "max" => max x y
  | "min" => min x y
  | "pin" => if y < x then x else if y > z then z else y
  | "val" => x
  | _ => 0

theorem evalGuide_pin_clamps_high (x y z : Int) (hxz : x ≤ z) (hyz : z < y) :
    evalGuideOp "pin" x y z = z := by
  have h1 : ¬ (y < x) := by omega
  simp [evalGuideOp, h1, hyz]

theorem evalGuide_if_pos (x y z : Int) (h : 0 < x) :
    evalGuideOp "?:" x y z = y := by
  simp [evalGuideOp, h]

theorem evalGuide_muldiv_zero_safe (x y : Int) :
    evalGuideOp "*/" x y 0 = 0 := by
  simp [evalGuideOp]

/-- DrawingML built-in preset guide names (`l`, `t`, `r`, `w`, `hc`, `cd4`, ...) for a shape
    of width `w` and height `h` (in EMU). Unknown names yield `none`. -/
def builtInGuideVal (name : String) (w h : Int) : Option Int :=
  match name with
  | "l" | "t" => some 0
  | "r" | "w" => some w
  | "b" | "h" => some h
  | "hc" | "wd2" => some (w / 2)
  | "vc" | "hd2" => some (h / 2)
  | "ss" => some (min w h)
  | "ls" => some (max w h)
  | "cd2" => some 10800000
  | "cd4" => some 5400000
  | "cd8" => some 2700000
  | "3cd4" => some 16200000
  | _ => none

theorem builtIn_cd4_is_90deg : builtInGuideVal "cd4" 100 200 = some 5400000 := rfl

/-- `alphaModFix` amount (per 100000) clamped to the valid opacity range `[0, 100000]`. -/
def clampAlphaModFix (amt : Int) : Int :=
  if amt < 0 then 0 else if amt > 100000 then 100000 else amt

theorem alphaModFix_clamps_above (amt : Int) (h : 100000 < amt) :
    clampAlphaModFix amt = 100000 := by
  have h1 : ¬ (amt < 0) := by omega
  simp [clampAlphaModFix, h1, h]

/-- SmartArt render source: a `dsp:drawing` cache, when present, takes precedence over
    re-laying-out the data model. -/
def smartArtRenderSource (hasDspDrawing hasDataModel : Bool) : String :=
  if hasDspDrawing then "dspDrawing" else if hasDataModel then "dataModelOutline" else "none"

theorem smartArt_prefers_dspDrawing (hasDataModel : Bool) :
    smartArtRenderSource true hasDataModel = "dspDrawing" := by
  simp [smartArtRenderSource]

/-- SmartArt `dgm:pt` types that carry semantic content. Presentation (`pres`) points are
    layout artifacts and are not semantic. -/
def isSemanticSmartArtPoint (ptType : String) : Bool :=
  ["doc", "node", "asst"].contains ptType

theorem smartArt_pres_not_semantic : isSemanticSmartArtPoint "pres" = false := by
  native_decide

/-! ## Wave 5: ODF enhanced geometry and index rendering
    Facts: facts/odf-enhanced-geometry-3d.json (draw:equation, default viewBox),
           facts/odf-indexes-toc-bib.json (text:index-body precedence). -/

/-- ODF `draw:equation` `if(cond, a, b)`: yields `a` when `cond > 0`, otherwise `b`. -/
def evalOdfGeomIf (cond a b : Int) : Int :=
  if cond > 0 then a else b

theorem odf_geom_if_pos (cond a b : Int) (h : 0 < cond) :
    evalOdfGeomIf cond a b = a := by
  simp [evalOdfGeomIf, h]

/-- Default per-axis `svg:viewBox` span when the attribute is omitted (`0 0 21600 21600`). -/
def odfDefaultViewBoxSpan : Int := 21600

/-- Resolve the viewBox span: an explicit positive span wins; otherwise the 21600 default. -/
def resolveOdfViewBox (explicitSpan : Option Int) : Int :=
  match explicitSpan with
  | some v => if v > 0 then v else odfDefaultViewBoxSpan
  | none => odfDefaultViewBoxSpan

theorem odf_viewbox_default_when_absent : resolveOdfViewBox none = 21600 := rfl

theorem odf_viewbox_explicit_positive (v : Int) (h : 0 < v) :
    resolveOdfViewBox (some v) = v := by
  simp [resolveOdfViewBox, h]

/-- Static viewer index source: the materialized `text:index-body` when present. Generated
    indexes are never regenerated from their `*-source` template in a static viewer. -/
def odfIndexRenderSource (hasIndexBody : Bool) : String :=
  if hasIndexBody then "index-body" else "empty"

theorem odf_index_body_rendered : odfIndexRenderSource true = "index-body" := rfl

theorem odf_index_source_never_regenerates (b : Bool) :
    odfIndexRenderSource b = "index-body" ∨ odfIndexRenderSource b = "empty" := by
  cases b <;> simp [odfIndexRenderSource]

end OfficeFormatFacts.DmlGuidesEffects
