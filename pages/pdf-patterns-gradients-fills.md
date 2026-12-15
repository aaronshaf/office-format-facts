---
id: "pdf/patterns-gradients-fills"
title: "PDF gradients, shading types, tiling patterns, and multi-stop fill functions"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["ShadingType","Coords","Domain","Extend","sh","PatternType","TilingType","XStep","YStep","PaintType","Background","FunctionType 0","FunctionType 2","FunctionType 3"]
facts: ["pdf.grad.axialShadingType2","pdf.grad.radialShadingType3","pdf.grad.meshShadingTypes4To7","pdf.grad.shOperatorVsPatternType2","pdf.pattern.tilingTypeAndSteps","pdf.pattern.uncoloredPaintType2","pdf.pattern.initialPageCoordinateSpace","pdf.grad.backgroundKeyIgnoredBySh","pdf.grad.bboxAndAntiAlias","pdf.grad.stitchingFunctionMultiStop","pdf.grad.exponentialAndSampledFunctions","pdf.grad.colorSpaceRestrictions","pdf.grad.gradientTextRendering"]
tests: ["corpus/pdf/d21-patterns-gradients-fills.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF gradients, shading types, tiling patterns, and multi-stop fill functions

**What a viewer does with it:** render axial, radial, and mesh shadings via `sh` or `/PatternType 2`, evaluate Type 0/2/3 multi-stop gradient functions, tile colored and uncolored (`/PaintType 2`) patterns anchored to the initial page coordinate space, and support gradient-filled text glyphs.

## Axial, radial, and mesh shadings

- **Axial (`/ShadingType 2`) & Radial (`/ShadingType 3`)**: `/Coords` defines `[x0 y0 x1 y1]` or `[x0 y0 r0 x1 y1 r1]`; `/Domain` defaults to `[0 1]`; `/Extend [start end]` extends boundary colours past endpoints.
- **Mesh shadings (`/ShadingType 4..7`)**: Gouraud triangle/lattice and Coons/tensor-product patch streams with `/BitsPerCoordinate`, `/BitsPerComponent`, `/BitsPerFlag`, and `/Decode`.
- **Multi-stop functions**: `FunctionType 3` stitches `k` sub-functions across `k - 1` `/Bounds` (typically `FunctionType 2` exponential ramps `C0 + x^N * (C1 - C0)` or `FunctionType 0` sampled LUTs).
- **Colour space & clipping**: `/ColorSpace` must not be `/Pattern` or `/Indexed`; `/BBox` clips the shading itself (not `/Background`); `sh` ignores `/Background`, whereas `/PatternType 2` honors it.

## Tiling patterns and coordinate freezing

- **Tiling (`/PatternType 1`)**: `/TilingType` (1 constant spacing, 2 no distortion, 3 faster spacing), `/XStep`/`/YStep` (independent of `/BBox` size), and `/PaintType 2` uncolored patterns receiving base colour via `[/Pattern /BaseSpace] cs ... scn`.
- **Initial coordinate space**: pattern `/Matrix` maps pattern space to the initial page (or Form XObject) coordinate space, **not** the active CTM at paint time.
- **Gradient text**: painted via `/Pattern cs /P1 scn` on `Tr 0/2/4/6`, or via `7 Tr` text clipping followed by `sh`.

## Viewer checklist

- Anchor pattern `/Matrix` to the initial page/Form user space rather than multiplying by the current CTM.
- Ignore shading `/Background` during `sh`, and honor it only inside `/PatternType 2`.
- Never allow `/Indexed` or `/Pattern` as a shading `/ColorSpace`.
- Support `/XStep`/`/YStep` differing from `/BBox` dimensions on tiling patterns.
