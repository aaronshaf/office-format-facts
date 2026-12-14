---
id: "wml/numbering"
title: "Word list numbering"
format: "OOXML WordprocessingML"
elements: ["w:numPr","w:abstractNum","w:num"]
facts: ["wml.p.numPr","wml.lvlOverride","wml.lvlRestart","wml.numRestart"]
tests: ["corpus/docx/t09-numbered-list.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word list numbering

**What a viewer does with it:** prefix paragraphs that opt into numbering with the correct marker (digit, bullet, letter, …) and keep per-list counters coherent across levels.

## Parts and links

Numbering definitions live in `/word/numbering.xml` when present. Paragraphs opt in through `w:pPr/w:numPr`, which pairs `w:numId` (a concrete list instance) with `w:ilvl` (0-based level).

`w:abstractNum` entries describe the level templates (`w:lvl` children keyed by `w:ilvl`). `w:num` entries bind a `w:numId` to an `w:abstractNumId` and may carry `w:lvlOverride` fragments that replace a single level’s settings or restart value.

## Overrides and starts

Each `w:lvl` may set `w:start` for the first displayed value at that level. `w:lvlOverride` can supply `w:startOverride` or embed a replacement `w:lvl` for one `w:ilvl`.

`w:lvlRestart` on a level says reaching that level restarts counting for another level identified by `w:val`.

`w:numRestart` on `w:numPr` requests instance resets at section or page boundaries (`continuous`, `eachSect`, `eachPage`). Boundary behavior in Word still needs confirmation.

## Viewer checklist

- Resolve `numId` → `abstractNum`, apply overrides, then read the effective `w:lvl` for `ilvl`.
- Track counters per active numbering instance and level stack.
- Recompute markers before line layout for each numbered paragraph.