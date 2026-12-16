---
id: "dml/smartart-diagrams"
title: "DrawingML SmartArt diagram parts, data model graph, layout engine, style labels, and dsp:drawing cache"
format: "OOXML DrawingML Diagrams (SmartArt)"
elements: ["dgm:relIds","dgm:dataModel","dgm:ptLst","dgm:pt","dgm:cxnLst","dgm:cxn","dgm:t","dgm:prSet","dgm:bg","dgm:whole","dgm:layoutDef","dgm:layoutNode","dgm:alg","dgm:forEach","dgm:choose","dgm:constrLst","dgm:ruleLst","dgm:colorsDef","dgm:styleDef","dgm:styleLbl","dsp:dataModelExt","dsp:drawing","dsp:spTree","dsp:sp"]
facts: ["dgm.packaging.fourPartsAndRelIds","dgm.packaging.dspDrawingFallback","dgm.dataModel.ptTypes","dgm.dataModel.cxnTypesAndOrder","dgm.dataModel.textAndPrSet","dgm.dataModel.bgAndWhole","dgm.layout.nodesAndAlgorithms","dgm.layout.forEachAndChoose","dgm.layout.constraintsAndRules","dgm.colors.styleLblAndCycle","dgm.quickStyle.styleLbl","dgm.dsp.modelIdLinkage","dgm.viewer.fallbackHierarchy","dgm.viewer.checklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# DrawingML diagrams (SmartArt)

**What a viewer does with it:** resolve the four diagram parts referenced by `dgm:relIds`, check `dgm:dataModel/dgm:extLst` for a cached `dsp:drawing` shape tree to paint directly over `dgm:bg` and inside `dgm:whole`, or fall back to either the `dgm:layoutDef` constraint solver or an ordered `parOf` text outline from `dgm:pt[@type="doc"]`.

## Packaging and pre-computed drawing cache

A graphic frame embeds SmartArt inside `a:graphic/a:graphicData` (scoped to the DrawingML 2006 diagram namespace) via a single `dgm:relIds` element carrying four required relationship attributes resolved through the host slide, worksheet drawing, or Word document `.rels` part:

- `@r:dm` -> `diagrams/dataN.xml` (`dgm:dataModel` semantic graph and text runs)
- `@r:lo` -> `diagrams/layoutN.xml` (`dgm:layoutDef` procedural layout rules)
- `@r:qs` -> `diagrams/quickStyleN.xml` (`dgm:styleDef` theme matrix and 3D presets)
- `@r:cs` -> `diagrams/colorsN.xml` (`dgm:colorsDef` palette slots and application rules)

Office producers also attach a `dsp:dataModelExt` element inside `dgm:dataModel/dgm:extLst/a:ext` whose `@relId` points to `diagrams/drawingN.xml` (`dsp:drawing` root under the MS-ODRAWXML diagram-drawing extension). Its `dsp:spTree` stores pre-computed `dsp:sp` and `dsp:grpSp` shapes with resolved transforms, geometry, fills, strokes, and text so viewers reproduce exact SmartArt rendering without executing the SmartArt layout engine. On each cached shape, `dsp:sp/@modelId` links back to the originating `dgm:pt/@modelId` in `diagrams/dataN.xml` (with optional `dsp:txXfrm` when text placement differs from shape bounds), keeping shape selection and accessibility aligned with semantic nodes.

## Data model: points, connections, text, and canvas chrome

Inside `dgm:dataModel`, `dgm:ptLst/dgm:pt` nodes (keyed by `@modelId`) take `@type` values:

- `doc` (single root anchoring the graph)
- `node` (default semantic content item)
- `asst` (org-chart assistant branch)
- `parTrans` / `sibTrans` (parent-child and peer-sibling transition nodes)
- `pres` (generated presentation layout node)

Edges in `dgm:cxnLst/dgm:cxn` connect `@srcId` to `@destId` (matching `dgm:pt/@modelId`) with `0`-based sibling indices `@srcOrd` and `@destOrd`. Connection `@type` defaults to `parOf` (semantic hierarchy), alongside `presOf` (binds a data node to a `pres` node), `presParOf` (presentation tree parent-child edge), and `unknownRelationship`.

Each `dgm:pt/dgm:t` holds standard DrawingML `a:bodyPr`, optional `a:lstStyle`, and `a:p` text runs. Sibling `dgm:pt/dgm:prSet` carries `@phldr` (unedited placeholder flag), `@presLayoutVars` (per-node layout overrides), `@presStyleLbl` (style label lookup key), and `0`-based `@presStyleIdx` / `@presStyleCnt` for color-list interpolation. At the diagram level, `dgm:dataModel/dgm:bg` supplies the background fill/effects and `dgm:whole` applies an outer `a:ln` border and effects.

## Layout tree: algorithms, iteration, branching, and constraints

`dgm:layoutDef/dgm:layoutNode` elements drive geometry through `dgm:alg/@type`: `composite` (constraint-placed children), `conn` (connector routing), `cycle` (radial layout), `hierChild` / `hierRoot` (hierarchy branches and roots), `lin` (linear rows/columns), `pyra` (pyramid bands), `snake` (wrapped serpentine grids), `sp` (spacers), and `tx` (text fitting).

`dgm:forEach` walks the data graph along `@axis` (`root`, `self`, `par`, `ancst`, `ch`, `des`, `precedSib`, `followSib`, `preced`, `follow`), filtered by `@ptType` and sliced with `1`-based `@st`, `@cnt`, and `@step`. `dgm:choose` evaluates ordered `dgm:if` conditions and falls back to `dgm:else`.

`dgm:constrLst/dgm:constr` sets widths (`w`), heights (`h`), primary font sizes (`primFontSz`), spacing (`sp`), and margins (`begMarg`, `endMarg`) via literal `@val` or `@fact` ratios against a `@refType` peer, while `dgm:ruleLst/dgm:rule` defines shrink bounds and step factors to reduce text size or spacing on overflow.

## Colors and quick styles

`dgm:colorsDef/dgm:styleLbl` associates shape and text color slots (`dgm:fillClrLst`, `dgm:linClrLst`, `dgm:effectClrLst`, `dgm:txFillClrLst`, etc., holding `dgm:clrData` entries) with `@meth`: `span` linearly interpolates stops across `@presStyleIdx`/`@presStyleCnt` (following `@hueDir` `cw` default or `ccw`), whereas `repeat` cycles modulo palette length (and `cycle` reflects back and forth).

`dgm:styleDef/dgm:styleLbl` matches presentation nodes by `@presStyleLbl` and supplies `dgm:style` (`a:lnRef`, `a:fillRef`, `a:effectRef`, `a:fontRef`), optional `dgm:scene3d` camera/lighting, `dgm:sp3d` bevels/extrusions, and `dgm:txPr` typography.

## Viewer fallback priority and checklist

Viewers render in two tiers: (1) paint `dsp:drawing/dsp:spTree` over `dgm:bg` and inside `dgm:whole` whenever `dsp:dataModelExt/@relId` resolves; (2) otherwise, if no full `dgm:layoutDef` solver runs, start at `dgm:pt[@type="doc"]` and walk outgoing `dgm:cxn[@type="parOf"]` edges ordered ascending by `@srcOrd` to emit `node`/`asst` `dgm:t` text while skipping `pres`, `parTrans`, and `sibTrans` points.

- Resolve `dgm:relIds` (`@r:dm`, `@r:lo`, `@r:qs`, `@r:cs`) through the host part `.rels`.
- Prefer `dsp:drawing/dsp:spTree` via `dsp:dataModelExt/@relId`, framed by `dgm:bg` and `dgm:whole`.
- Map `dsp:sp/@modelId` back to `dgm:pt/@modelId` (honoring `dsp:txXfrm` when present).
- Without `dsp:drawing`, solve `dgm:layoutDef` or extract the `@srcOrd`-sorted `parOf` text outline from `doc`, omitting transition and presentation-only points.
