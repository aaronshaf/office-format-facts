---
id: "sml/xlsx-rich-value-array-entity"
title: "SpreadsheetML Array and Entity rich values (MS-XLSX §2.3.6.1.1, §2.3.6.1.2)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_array", "_entity", "array", "arrayData", "CT_ArrayValue", "CT_RichValueStructure"]
facts: ["sml.xlsxRichArray.overview","sml.xlsxRichArray.typeToken","sml.xlsxRichArray.requiredArrayKey","sml.xlsxRichArray.partContentType","sml.xlsxRichArray.partPrerequisites","sml.xlsxRichArray.indexResolution","sml.xlsxRichArray.otherKeyFlagDefaults","sml.xlsxRichEntity.overview","sml.xlsxRichEntity.typeToken","sml.xlsxRichEntity.noMandatedKeys","sml.xlsxRichEntity.keyFlagDefaults","sml.xlsxRichEntity.nestedCard","sml.xlsxRichEntity.distinctFromLinkedEntity","sml.xlsxRichArray.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Array and Entity rich values

**What a viewer does with it:** expand a spilled payload from an array index, or draw an open property bag as a nested card.

## Array type (`_array`)

Branch on `structure/@t` equal to `_array`. The only required key is `array` (type `a`), a zero-based index into `CT_ArrayValue` slots on the Rich Value Array part (`arrayData`). Walk Metadata → `rvData` → implicit `rdArray` before reading that slot. The part media type is `application/vnd.ms-excel.rdArray+xml`; its presence also requires Rich Value Data and Rich Value Structure parts.

Keys other than `array` default to visible in card view, dot notation, and autocomplete.

## Entity type (`_entity`)

Branch on `structure/@t` equal to `_entity`. This clause lists no mandated inner keys; treat the row as an open bag and draw it as a nested card. The same three flags default to true. An `r`-typed field points at another rich-value row and is itself drawn as a nested card or typed payload.

A generic `_entity` bag is not a linked-entity wrapper (`_linkedentity`, `_linkedentity2`); those tokens publish required service identifiers in later clauses.

## Viewer checklist

1. Detect `_array` or `_entity` on the structure token.
2. For arrays: resolve the `array` index through `rvData` into `arrayData`.
3. For entities: enumerate every key and draw a nested card.
4. Follow `r` references before formatting nested field text.
5. Degrade a dangling array index to a placeholder; do not abort the workbook open.
