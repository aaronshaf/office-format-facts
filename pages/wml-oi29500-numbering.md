---
id: "wml/oi29500-numbering"
title: "WordprocessingML numbering: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:abstractNum","w:abstractNumId","w:ilvl","w:isLgl","w:lvl","w:lvlJc","w:lvlRestart","w:lvlText","w:name","w:num","w:numFmt","w:numId","w:numStyleLink","w:pPr","w:pStyle","w:rPr","w:start","w:styleLink"]
facts: ["wml.oi29500Numbering.abstractNumIdNegative","wml.oi29500Numbering.abstractNumIdRefMinZero","wml.oi29500Numbering.ilvlReferenceRange","wml.oi29500Numbering.isLglAppliesAllLevels","wml.oi29500Numbering.isLglHonorsNoneFormat","wml.oi29500Numbering.lvlDefinitionIlvlRange","wml.oi29500Numbering.lvlTentativeShownInUi","wml.oi29500Numbering.lvlJcSupportedValues","wml.oi29500Numbering.lvlRestartValueRange","wml.oi29500Numbering.lvlRestartIgnoredOnOverride","wml.oi29500Numbering.lvlRestartOnHigherLevels","wml.oi29500Numbering.lvlTextEscapeAndLengthLimits","wml.oi29500Numbering.lvlTextForwardLevelIgnored","wml.oi29500Numbering.lvlTextMissingValNeedsNull","wml.oi29500Numbering.linkedStyleIdLength","wml.oi29500Numbering.numIdDecimalLength","wml.oi29500Numbering.numFmtBulletUsesLiteralLvlText","wml.oi29500Numbering.numFmtFormatOnlyForCustom","wml.oi29500Numbering.numIdRefMinZero","wml.oi29500Numbering.numLvlPPrChildren","wml.oi29500Numbering.numLvlRPrDroppedChildren","wml.oi29500Numbering.startMinZeroAndOverrideIgnored"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML numbering

**What a viewer does with it:** resolve list definitions, level text, counters, and numbering property bags the way Word loads and paints them.

## Abstract definitions and references

`abstractNumId` on an abstract definition must not be negative; Word refuses the file when it is. Reference `abstractNumId` and paragraph `numId` values must be at least zero. A `num` instance `numId` decimal form may use at most 32 characters.

Paragraph `ilvl` references must sit in 0..255. Definition `lvl` nodes allow `ilvl` only from 0 through 8; values outside that band make Word reject the file. Tentative definition levels still appear in Word multilevel list UI.

## Level text, formats, and justification

`lvlJc` is limited to start, center, and end. With `numFmt` bullet, Word prints `lvlText` literally and ignores percent placeholders. The `format` attribute on `numFmt` applies only when `val` is custom.

`lvlText` allows at most nine `percent-one-through-nine` placeholders, and the expanded display may be at most 31 characters. A placeholder for a deeper level than the current one invalidates the whole `lvlText`. If `val` is omitted, `null` must be on.

`isLgl` forces Arabic-style display on every level including the current one, except where a level uses the none format—those stay none.

## Restart rules and starting values

`lvlRestart` values must be 0..7. Word ignores `lvlRestart` under override `lvl` nodes. Counters restart when the named level or any shallower level is used; the same rule applies when `lvlRestart` is omitted (treat it like pointing at the previous level with higher-level restarts).

`start` must be at least zero on definition levels; `start` on override `lvl` is ignored.

## Style links and property bags

`name`, `numStyleLink`, `pStyle`, and `styleLink` string values are capped at 253 characters in Word.

On numbering level `pPr`, Word drops `cnfStyle`, `divId`, `pPrChange`, `rPr`, and `sectPr`, and in instance levels only `jc`, `ind`, and `tabs` are accepted. On numbering symbol `rPr`, Word drops `highlight`, `oMath`, `rPrChange`, and `rStyle`.

## Viewer checklist

- Fail load or clamp negative `abstractNumId`, out-of-range `ilvl`, and `lvl` definition indices above 8.
- Enforce `lvlText` placeholder count, expanded length, forward-reference rejection, and `null` when `val` is missing.
- Apply `isLgl` globally but respect none `numFmt`; honour bullet literal `lvlText`.
- Restart counters on named or higher levels; ignore `lvlRestart` and `start` on overrides.
- Strip disallowed `pPr` and `rPr` children under numbering levels.