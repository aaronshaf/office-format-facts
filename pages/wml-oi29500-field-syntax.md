---
id: "wml/oi29500-field-syntax"
title: "WordprocessingML field syntax: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:bookmarkStart","w:instrText"]
facts: ["wml.oi29500FieldSyntax.fieldTypeNeedsSeparatorSpace","wml.oi29500FieldSyntax.switchCountLimits","wml.oi29500FieldSyntax.pictureSwitchSingleAndLeading","wml.oi29500FieldSyntax.documentInformationFieldTypeAdded","wml.oi29500FieldSyntax.linksAndReferencesFieldTypesAdded","wml.oi29500FieldSyntax.userDefinedFieldsUnimplemented","wml.oi29500FieldSyntax.instructionMeansCode","wml.oi29500FieldSyntax.fieldTypeNameNoNesting","wml.oi29500FieldSyntax.cellReferenceBookmarkInTable","wml.oi29500FieldSyntax.cellReferenceBookmarkOutsideTable","wml.oi29500FieldSyntax.reservedFunctionNamesNotBookmarks","wml.oi29500FieldSyntax.percentBindsTighterThanMultiplicative","wml.oi29500FieldSyntax.r1c1CellReferencesAbsoluteOnly","wml.oi29500FieldSyntax.dateSwitchQuotingRule","wml.oi29500FieldSyntax.mergeFormatInetPictureFields","wml.oi29500FieldSyntax.mergeFormatInetOtherFields"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# WordprocessingML field syntax

**What a viewer does with it:** parse field codes the way Word does, including its switch limits, the field types it recognises beyond the general syntax, and how formulas read bookmarks, cell references, and operators.

## Parsing the instruction

Whitespace separates a field type from its arguments unless the instruction opens with another field. Word reads "instruction" here as "code", and a code may contain a nested field, but a field-type name may not be built from nested fields. User-defined fields are not implemented.

A field may carry at most ten formatting switches and ten field-specific switches. If it has a picture switch, there is at most one, and it must come first.

## Field types Word adds

Beyond the general syntax, Word recognises `PRIVATE` as a document-information field, and `DDE`, `DDEAUTO`, `GLOSSARY`, `INCLUDE`, `IMPORT`, and `SHAPE` as links-and-references fields. Some of these replace the general meaning.

## Formulas, bookmarks, and cell references

Inside a table, a formula that names a cell-style bookmark which does not exist raises an error. An existing cell without a number counts as 0. Outside a table, a missing or non-numeric bookmark counts as 0. A reserved function name cannot serve as a bookmark inside a formula.

The percentage operator binds more tightly than multiplication, division, and exponentiation. Cell references may be written in R1C1 form, but only in absolute form.

## Switches for dates and general formatting

A date-time switch argument with whitespace must be quoted; without whitespace, quotes are optional.

`MERGEFORMATINET` has an extra meaning on `INCLUDEPICTURE` and `IMPORT`: an updated picture takes the dimensions of the previous one. On every other field it acts as `MERGEFORMAT`.

## Viewer checklist

- Split field type from arguments at whitespace, except when the instruction begins with a nested field.
- Enforce ten formatting and ten field-specific switches; allow one picture switch, placed first.
- Recognise the Word-added field types, and do not evaluate user-defined fields.
- Reject field types assembled from nested fields.
- Resolve cell-style bookmarks in tables against the cell (error, zero, or value); outside tables, use zero for missing or non-numeric bookmarks.
- Apply the percent operator before `*`, `/`, and `^`; accept R1C1 references only in absolute form.
- Require quotes around date-time switch arguments that contain spaces.
- Keep picture dimensions for `MERGEFORMATINET` on `INCLUDEPICTURE` and `IMPORT`; treat it as `MERGEFORMAT` elsewhere.
