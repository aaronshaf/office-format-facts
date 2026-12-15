---
id: "pdf/paths-extgstate"
title: "PDF path construction, painting, clipping, and ExtGState parameters"
format: "PDF 1.7 / PDF 2.0 (ISO 32000)"
elements: ["m","l","c","v","y","h","re","S","s","f","f*","B","B*","b","b*","n","W","W*","J","j","M","d","gs","ExtGState","LW","LC","LJ","ML","D","TK"]
facts: ["pdf.path.constructionOps","pdf.path.paintingOps","pdf.path.windingRules","pdf.path.clippingOps","pdf.path.lineCap","pdf.path.lineJoin","pdf.path.miterLimit","pdf.path.dashPattern","pdf.extgstate.geometryKeys","pdf.extgstate.transparencyAndColorKeys","pdf.extgstate.fontAndTextKnockout","pdf.extgstate.transferAndHalftonePdf20","pdf.path.degenerateSubpaths"]
tests: ["corpus/pdf/d12-paths-extgstate.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF path construction, painting, clipping, and ExtGState parameters

**What a viewer does with it:** build subpaths from line, cubic Bézier, and rectangle operators, resolve fills and clips with the exact non-zero winding or even-odd rule, style strokes with line cap/join/miter/dash parameters, and apply `/ExtGState` dictionaries atomically via `gs`.

## Path construction, painting, and clipping

- **Construction**: `m` starts a subpath; `l`, `c`, `v`, and `y` extend from the current point; `h` closes the subpath; `re` appends a complete closed rectangle subpath.
- **Painting**: `S`/`s` stroke, `f`/`F` fill (non-zero winding), `f*` fills (even-odd), `B`/`B*`/`b`/`b*` fill then stroke, and `n` ends the path without painting (typically after `W`/`W*`). Filling implicitly closes open subpaths, and every painting operator clears the current path.
- **Winding rules**: non-zero winding checks whether a ray's signed crossing sum is non-zero; even-odd checks whether the total crossing count is odd.
- **Clipping**: `W` (non-zero) and `W*` (even-odd) intersect the clipping path only when the immediately following path-painting operator finishes. Restoring a wider clip requires `q`/`Q`.

## Stroke styling and degenerate subpaths

- **Line cap (`J` / `/LC`)**: `0` butt (default), `1` round, `2` projecting square. Zero-length subpaths paint a circle under round caps and nothing under butt caps.
- **Line join (`j` / `/LJ`)**: `0` miter (default), `1` round, `2` bevel.
- **Miter limit (`M` / `/ML`)**: default `10.0`; whenever `1 / sin(phi / 2)` exceeds the miter limit, the vertex falls back to a bevel join.
- **Dash pattern (`d` / `/D`)**: `[dashArray] dashPhase`; `[] 0` is solid, odd-length arrays double to alternate on/off lengths, and dash phase resets per subpath.

## ExtGState parameter dictionaries (`gs`)

`gs` merges only the keys present in the referenced `/ExtGState` dictionary into the current graphics state:

- **Geometry & rendering**: `/LW`, `/LC`, `/LJ`, `/ML`, `/D`, `/RI`, `/FL`, `/SM`, `/SA`.
- **Transparency & overprint**: `/BM`, `/SMask`, `/CA`, `/ca`, `/AIS`, `/OP`, `/op` (defaults to `/OP`), `/OPM`, and PDF 2.0 `/UseBlackPtComp`.
- **Text & legacy device keys**: `/Font` (`[fontRef, size]`), `/TK` (text knockout boolean, default `true`), and `/HT` (with `/TR`, `/TR2`, `/BG`, `/UCR` deprecated in PDF 2.0).

## Viewer checklist

- Clear the current path after every painting operator (`S`, `f`, `B`, `n`, etc.), applying deferred `W`/`W*` clips first.
- Distinguish `f`/`W` (non-zero winding) from `f*`/`W*` (even-odd) and support round-cap dots on zero-length subpaths.
- Convert miter joins to bevel when `1 / sin(phi / 2) > ML`.
- Honor `/TK` on semi-transparent text runs so overlapping glyphs do not double-darken.
