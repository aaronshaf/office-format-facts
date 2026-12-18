---
id: "sml/xlsx-rich-value-array-entity"
title: "SpreadsheetML Array and Entity rich values (MS-XLSX §2.3.6.1.1, §2.3.6.1.2)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_array", "_entity", "CT_RichValueStructure", "CT_ArrayValue"]
facts: ["sml.xlsxRichArray.overview","sml.xlsxRichArray.typeToken","sml.xlsxRichArray.requiredArrayKey","sml.xlsxRichArray.partWiring","sml.xlsxRichArray.extraKeysAllowed","sml.xlsxRichArray.otherKeyFlagDefaults","sml.xlsxRichArray.fallbackInteraction","sml.xlsxRichEntity.overview","sml.xlsxRichEntity.typeToken","sml.xlsxRichEntity.noMandatoryKeys","sml.xlsxRichEntity.otherKeyFlagDefaults","sml.xlsxRichEntity.nestingViaReference","sml.xlsxRichEntity.distinctFromLinkedEntity","sml.xlsxRichArrayEntity.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Array and Entity rich values

**What a viewer does with it:** expand spilled results from array indices, or render open property bags for generic entities.

## Array type (`_array`)

Records branch on `structure/@t` equal to `_array`. The only required key is **array** with type `a`, giving a zero-based index into `CT_ArrayValue` rows on the Rich Value Array part (`arrayData`). Walk Metadata → Rich Value Data → `rdArray` before dereferencing the index.

Other keys on the structure are optional. Their key flags default to visible in card view, dot notation, and autocomplete unless type metadata overrides them. When both a fallback scalar and an array structure exist, prefer the array payload for grid layout.

## Entity type (`_entity`)

Entity cards use `structure/@t` `_entity` and carry an arbitrary set of key rows—MS-XLSX does not mandate inner key names for this token. Default key flags match the array type (all true). Values may reference other rich-value rows via `r`, enabling nested entities, hyperlinks, or errors.

Plain `_entity` bags are not the same as linked-entity tokens (`_linkedentity`, `_linkedentity2`), which define required service identifiers in separate clauses.

## Viewer checklist

1. Read `@t` to choose array versus entity handling.
2. For arrays, resolve the `array` index through `arrayData`.
3. For entities, enumerate KVPs without assuming a fixed schema.
4. Follow `r` references before formatting nested field text.