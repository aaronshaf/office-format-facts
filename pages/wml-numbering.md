---
id: "wml/numbering"
title: "Word list numbering"
format: "OOXML WordprocessingML"
elements: ["w:numPr","w:abstractNum","w:num"]
facts: ["wml.numbering.part","wml.abstractNum","wml.lvl.index","wml.num.instance","wml.p.numPr","wml.lvlOverride","wml.lvl.start","wml.lvlRestart","wml.numRestart","wml.lvl.format","wml.numPr.zeroAndStyleLinks","wml.numbering.viewer"]
tests: ["corpus/docx/t09-numbered-list.docx","corpus/docx/t12-numbering-override.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Word list numbering

**What a viewer does with it:** resolve list definitions and level overrides, format counter markers per level, and keep per-list counters coherent across paragraph sequences.

## Parts, instances, and style links

Optional `/word/numbering.xml` stores `w:abstractNum` templates (up to 9 levels `w:lvl` keyed by 0-based `w:ilvl`, typically `0..8`, with `w:nsid`, `w:multiLevelType` in `singleLevel`/`multilevel`/`hybridMultilevel`, `w:tmpl`, `w:name`, `w:styleLink`, and `w:numStyleLink`) alongside `w:num` instances that bind `w:numId` to `w:abstractNumId` and optional `w:lvlOverride` entries (`w:startOverride` or replacement `w:lvl`).

Paragraphs attach via `w:pPr/w:numPr` (`w:numId` and `w:ilvl`, where omitted `w:ilvl` defaults to `0`). Setting `w:numId/@w:val="0"` explicitly cancels numbering inherited from a paragraph style. Conversely, `w:lvl/w:pStyle` binds a paragraph style to that list level, while `w:styleLink` and `w:numStyleLink` delegate definitions through numbering styles.

## Formatting, starts, and restarts

Each `w:lvl` specifies its label via `w:numFmt` (`decimal`, `lowerLetter`, `upperLetter`, `lowerRoman`, `upperRoman`, `ordinal`, `bullet`, `none`, …), `w:lvlText` (interpolating 1-based `%1..%9` counters; `@w:null="1"` marks an empty label), `w:suff` (`tab` default, `space`, or `nothing`), `w:isLgl` (forcing Arabic digits for outer `%k` placeholders), and `w:lvlJc`.

`w:start/@w:val` sets the initial counter at that level (omitted `w:start` defaults to `0` per ECMA-376 and LibreOffice observation; Microsoft Word default needs confirmation) unless overridden by `w:lvlOverride/w:startOverride`. `w:lvlRestart/@w:val` on level `L` holds a 1-based level (`1..9`) whose occurrence restarts `L`, or `0` to disable automatic restart. By contrast, `w:numRestart` (`continuous`, `eachSect`, `eachPage`) belongs on `w:footnotePr` / `w:endnotePr` (note boundary behavior needs Word confirmation), not `w:pPr/w:numPr`.

## Viewer checklist

- Resolve `numId` → `abstractNum`, apply `w:lvlOverride` replacements, and cancel inherited list numbering when `w:numId="0"`.
- Track counters per `(numId, ilvl stack)` instance and honor `w:lvlRestart`, `w:startOverride`, and `w:isLgl`.
- Recompute formatted labels from `w:numFmt`, `w:lvlText`, and `w:suff` before line layout.
