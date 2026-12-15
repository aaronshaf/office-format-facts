---
id: "pdf/functions-shadings-ocg-deep"
title: "PDF Functions (Types 0/2/3/4), Mesh & Gradient Shadings, and OCG Usage/RBGroups"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["FunctionType","Domain","Range","Bounds","Encode","ShadingType","Extend","Background","sh","Usage","RBGroups","Locked"]
facts: ["pdf.func.type0SampledMultilinear","pdf.func.type2ExponentialFormula","pdf.func.type3StitchingBounds","pdf.func.type4PostScriptSubset","pdf.func.shadingMeshStreamRequired","pdf.func.shadingType1DomainMatrix","pdf.func.shadingAxialRadialExtend","pdf.func.shadingBackgroundVsShOp","pdf.func.shadingRadialConeDegeneracy","pdf.func.ocgUsageViewPrintExport","pdf.func.ocgRadioButtonGroups","pdf.func.ocgLockedAndIntent","pdf.func.viewerChecklist"]
tests: ["corpus/pdf/d06-colors-transparency.pdf","corpus/pdf/d21-patterns-gradients-fills.pdf","corpus/pdf/d23-color-management-spaces.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF Functions (Types 0/2/3/4), Mesh & Gradient Shadings, and OCG Usage/`RBGroups`

**What a viewer does with it:** evaluate all four ISO 32000 function types (sampled, exponential, stitching, and degree-based PostScript calculator), render Axial/Radial/Function/Mesh shadings with exact `/Extend` and `/Background` rules, and evaluate OCG `/Usage` (`View`/`Print`/`Export`), `/RBGroups`, and `/Locked` layers.

## PDF Functions (Types 0, 2, 3, and 4)

- **Type 0 (Sampled)** & **Type 2 (Exponential)**: Type 0 maps clamped `/Domain` inputs through `/Encode` into a `/BitsPerSample` (`1, 2, 4, 8, 12, 16, 24, 32`) lookup table with multilinear (`/Order 1`) or cubic (`/Order 3`) interpolation. Type 2 computes `C0_j + x^N * (C1_j - C0_j)` (default `C0 = [0]`, `C1 = [1]`).
- **Type 3 (Stitching)** & **Type 4 (PostScript Calculator)**: Type 3 partitions `[Domain_0, Domain_1]` with `k - 1` strictly increasing `/Bounds` (closing the final interval at `Domain_1`) and remaps into `/Encode`. Type 4 runs a sandboxed stack-based PostScript subset inside `{ ... }` with trig in **degrees** (`sin`, `cos`, `atan`), no loops or dicts, and `/Range` clamping.

## Shadings and Optional Content Groups

- **Shadings (Types 1–7)**: Type 1 evaluates a 2-input `/Function` over `/Domain` via `/Matrix`; Types 2 (Axial) and 3 (Radial) honour `/Extend [start end]` (default `[false false]`) and solve `r(s) >= 0` for radial cones; Types 4–7 (Gouraud/Coons/Tensor meshes) MUST be stream objects. `/Background` applies ONLY to `/PatternType 2` shading patterns and is **ignored** by the direct `sh` operator.
- **OCG `/Usage`, `/RBGroups`, `/Locked`**: `/Usage` selects `/ViewState` vs `/PrintState` vs `/ExportState` according to rendering intent unless overridden by the user; `/RBGroups` enforces mutually exclusive radio layers; `/Locked` prevents UI toggling.

## Viewer checklist

- Clamp Type 0/2/3/4 function inputs to `/Domain`, use degrees in Type 4 trig, and close the last Type 3 `/Bounds` interval at `Domain[1]`.
- Ignore shading `/Background` on direct `sh` operators and clip Axial/Radial shadings when `/Extend` flags are `false`.
- Require stream objects for Mesh Shadings (Types 4–7) with valid `BitsPerCoordinate`/`BitsPerComponent`/`BitsPerFlag`.
- Evaluate OCG `/Usage` (`/ViewState` vs `/PrintState`) by rendering intent and enforce `/RBGroups` mutual exclusion and `/Locked` UI guards.
