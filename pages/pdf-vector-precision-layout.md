---
id: "pdf/vector-precision-layout"
title: "PDF vector curves, rectangle winding, centered strokes, singular matrices, and precision"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["c","v","y","re","h","s","B","W","i","FL","SM","d","cm"]
facts: ["pdf.vec.bezierCircleKappa","pdf.vec.flatnessTolerance","pdf.vec.smoothnessTolerance","pdf.vec.bezierShorthandVAndY","pdf.vec.rectOrientationWinding","pdf.vec.nestedClipIntersectionEmpty","pdf.vec.fillThenStrokePaintOrder","pdf.vec.centeredStrokeAlignment","pdf.vec.dashPhaseWrap","pdf.vec.closedSubpathJoinVsCap","pdf.vec.singularMatrixGuard","pdf.vec.cmPreMultiplicationOrder","pdf.vec.float64CoordinatePrecision","pdf.vec.clipAppliesToCompoundAndStrokedPaths","pdf.vec.paintersOrderInterleaving"]
tests: ["corpus/pdf/d12-paths-extgstate.pdf", "corpus/pdf/d20-page-geometry-viewport.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF vector curves, rectangle winding, centered strokes, singular matrices, and precision

**What a viewer does with it:** tessellate cubic Bézier arcs and `v`/`y` shorthands to flatness `/FL`, preserve signed `re` winding for non-zero fill holes, paint fill-before-stroke on `B`/`B*`/`b`/`b*` with centered strokes, distinguish closed `h` joins from open caps, and guard against singular (`ad - bc = 0`) matrices in float64.

## Curves, winding, clipping, and paint order

- **Bézier curves & tolerances**: circles/rounded corners use 4 cubic `c` segments (`kappa ≈ 0.55228475`); `v` reuses P0 as P1 and `y` reuses P3 as P2; `i`/`/FL` sets curve flatness (default `1.0` px) and `/SM` sets shading smoothness.
- **Rectangle winding & clipping**: `re` with `w * h > 0` winds CCW (`+1`) and `w * h < 0` winds CW (`-1`) — never normalize negative `w`/`h` before winding; disjoint `W` clips yield an empty clip suppressing all painting until `Q`. Every active clipping path (`W`/`W* n`, including unclosed 4-vertex `m l l l W* n` strips, or Form `/BBox`) MUST clip ALL subsequent painted paths in the current `q`/`Q` state — including multi-subpath compound fills (`re re f*`), stroked paths (`S`/`s`/`B`/`B*`), and Bézier curves (`c`/`v`/`y`), never just single filled rectangles.
- **Strokes, joins, dashes & painter's order**: `B`/`B*`/`b`/`b*` always fill first and stroke second; strokes are centered symmetrically on paths; `h S` / `s` joins start/end with a line join whereas open coinciding endpoints paint two line caps; dash phase wraps modulo cycle sum and resets per subpath. All graphic objects (paths, Image XObjects `Do`, shadings `sh`, text) MUST composite in exact content-stream painter's order (ISO 32000-1 §8.2) — never bucket all paths into one layer beneath images.

## Matrices and numerical precision

- **Concatenation & singularity**: `cm` pre-multiplies `CTM := M_cm * CTM`; singular matrices (`a*d - b*c == 0`) must be guarded so zero-scaled XObjects do not crash inverters; float64 matrix/path math prevents jitter on large-coordinate drawings.

## Viewer checklist

- Preserve `re` signed winding when `w < 0` or `h < 0` so non-zero fills (`f`) cut holes accurately.
- Guard `a*d - b*c == 0` before inverting any CTM or Form XObject `/Matrix`.
- Keep empty clips active until `Q` rather than treating them as unclipped.
- Evaluate CTM and path transforms in 64-bit floating point.
