---
id: "wml/oi29500-style-definitions"
title: "WordprocessingML style definitions: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:style","w:aliases","w:autoRedefine","w:basedOn","w:latentStyles","w:lsdException","w:link","w:name","w:next","w:personal","w:personalCompose","w:personalReply","w:uiPriority","w:pPr","w:rPr","w:tblLook","w:tblStylePr"]
facts: ["wml.oi29500Styles.inheritanceMayRepeat","wml.oi29500Styles.paragraphBeforeNumbering","wml.oi29500Styles.toggleEvenFalseLevels","wml.oi29500Styles.toggleMissingUsesDocDefaults","wml.oi29500Styles.tableStyleTogglePre2016","wml.oi29500Styles.aliasDuplicatesAndCommas","wml.oi29500Styles.styleRefValLength","wml.oi29500Styles.autoRedefineParagraphOnly","wml.oi29500Styles.basedOnNoCycles","wml.oi29500Styles.latentStylesPriorityCount","wml.oi29500Styles.linkLastWinsBidirectional","wml.oi29500Styles.nameCommaBan","wml.oi29500Styles.nameCombinedLength","wml.oi29500Styles.nameWhitespaceTrim","wml.oi29500Styles.reservedBuiltinNames","wml.oi29500Styles.personalBooleanVal","wml.oi29500Styles.specialStyleIgnoredChildren","wml.oi29500Styles.styleCountCap","wml.oi29500Styles.uiPriorityRangeDefault","wml.oi29500Styles.defaultPPrForbiddenChildren","wml.oi29500Styles.defaultRPrForbiddenChildren","wml.oi29500Styles.tableStyleCornerToggleOrder"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# WordprocessingML style definitions

**What a viewer does with it:** resolve style inheritance, names, links, and UI priority the way Word does, including toggle math and reserved built-in names.

## Inheritance and toggles

A style may restate a property that document defaults or an ancestor already set. That restatement is normal in Word files.

On a numbered paragraph, paragraph-style properties are applied first and numbering-style properties second, so numbering wins conflicts.

When a toggle is absent from direct formatting, the document default is true, and several layers set that toggle, Word turns it on only if an even count of those layers resolve off. A silent layer takes the document default, not a property-level fallback. Word before 2016 only honours table-style toggles written on the table style itself.

## Names, aliases, and identifiers

`aliases` drops duplicate names (including a copy of the primary) and stops after a doubled comma. `aliases`, `basedOn`, `link`, and `next` `val` strings, and `styleId`, are capped at 253 characters; overflow aliases are dropped and an overlong `styleId` is ignored.

A primary `name` cannot contain a comma. The primary name plus aliases plus comma separators together cannot exceed 253 characters. Leading and trailing spaces on the primary name are stripped.

Word reserves built-in names bound to specific kinds (paragraph, character, table, numbering). A reserved name with a missing or wrong kind is renamed or retyped to match.

`basedOn` must be acyclic.

## Latent styles, links, and personal flags

`defUIPriority` and `lsdException` `uiPriority` are 0..99. Missing `defUIPriority` is 0. `count` walks built-in styles by their built-in index; a missing `count` covers every known built-in.

Several `link` elements that name the same target keep only the last pairing. A one-way link is turned into a two-way pairing.

`personal`, `personalCompose`, and `personalReply` are boolean flags, not styleId lookups.

## Style shells, counts, and UI order

`autoRedefine` is honoured only on paragraph styles.

Children of styles whose `styleId` is `TableNormal`, `NoList`, or `DefaultParagraphFont` are ignored. A package with more than 4079 styles will not open.

`uiPriority` `val` is 0..99. A missing `uiPriority` sorts the style to the front of the picker.

## Document-default pPr and rPr

On styles-part default `pPr`, Word rejects `rPr`, `sectPr`, `pStyle`, `divId`, `cnfStyle`, and `pPrChange`. On default `rPr`, it rejects `rStyle`, `rtl`, `highlight`, `cs`, `oMath`, and `rPrChange`.

## Table-style corners and toggle assignment

A corner-cell override runs only when `tblLook` has both the matching first-or-last row flag and the matching first-or-last column flag on. A toggle in a table style assigns its value instead of flipping the prior layer. Conditional layers stack as: odd then even row stripes, odd then even column stripes, opening then closing column, opening then closing row, then the four corners; later layers win.

## Viewer checklist

- Apply paragraph style before numbering style on a numbered paragraph.
- For toggles with a true document default and no direct setting, apply true only when an even count of setting layers resolve off; silent layers use document defaults.
- Cap style ids, alias `val`, and the combined name-plus-aliases string at 253 characters; ban commas in the primary name; trim its ends.
- Correct reserved built-in names that have the wrong type; require an acyclic `basedOn` chain.
- Keep only the last `link` to a given style and make one-way links mutual.
- Skip children of `TableNormal`, `NoList`, and `DefaultParagraphFont`; refuse more than 4079 styles.
- Clamp UI and latent priority to 0..99, defaulting missing values toward the front / zero.
- Drop the listed children under default `pPr`/`rPr`.
- Gate table-style corners on both `tblLook` bits and treat table-style toggles as assignments.
