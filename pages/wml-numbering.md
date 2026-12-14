---
id: "wml/numbering"
title: "Word list numbering"
format: "OOXML WordprocessingML"
elements: ["w:numPr","w:abstractNum","w:num"]
facts: ["wml.numbering.part","wml.abstractNum","wml.lvl.index","wml.num.instance","wml.p.numPr","wml.lvlOverride","wml.lvl.start","wml.lvlRestart","wml.numRestart","wml.numbering.viewer"]
tests: ["corpus/docx/t09-numbered-list.docx","corpus/docx/t12-numbering-override.docx"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Word list numbering

**What a viewer does with it:** prefix paragraphs that opt into numbering with the correct marker (digit, bullet, letter, …) and keep per-list counters coherent across levels.

## Parts and links

Numbering definitions live in `/word/numbering.xml` when present. Paragraphs opt in through `w:pPr/w:numPr`, which pairs `w:numId` (a concrete list instance) with `w:ilvl` (0-based level index, typically `0`..`8`).

`w:abstractNum` entries describe level templates (`w:lvl` children keyed by `w:ilvl`). `w:num` entries bind a `w:numId` to an `w:abstractNumId` and may carry `w:lvlOverride` fragments that supply `w:startOverride` or replace a single `w:lvl`.

## Overrides, starts, and restarts

Each `w:lvl` may set `w:start` as an integer (commonly `>= 0`; an omitted `w:start` defaults to `0`, observed in LibreOffice and pending Word confirmation) for the first displayed value at that level unless overridden by `w:lvlOverride/w:startOverride`.

`w:lvlRestart` on level `L` (`w:lvl`) holds a 1-based level number (`1`..`9`) whose occurrence restarts this level `L`, or `0` to disable automatic restart.

Note that `w:numRestart` (`continuous`, `eachSect`, `eachPage`) belongs to footnote/endnote properties (`w:footnotePr`, `w:endnotePr`), not `w:pPr/w:numPr`; list numbering restarts instead use `w:lvlOverride/w:startOverride` or `w:lvlRestart`. Footnote/endnote boundary restart behavior in Word still needs confirmation.

## Viewer checklist

- Resolve `numId` → `abstractNum`, apply `w:lvlOverride` replacements, then read the effective `w:lvl` for `ilvl`.
- Track counters per active `(numId, ilvl stack)` numbering instance.
- Recompute markers before line layout for each numbered paragraph.
