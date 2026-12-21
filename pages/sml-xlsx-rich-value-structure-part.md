---
id: "sml/xlsx-rich-value-structure-part"
title: "SpreadsheetML Rich Value Structure part (MS-XLSX §2.1.11)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["rvStructures", "CT_RichValueStructures", "CT_RichValueStructure", "CT_Key"]
facts: ["sml.xlsxRichStruct.overview","sml.xlsxRichStruct.partPackaging","sml.xlsxRichStruct.prerequisitePair","sml.xlsxRichStruct.optionalTypesLink","sml.xlsxRichStruct.structuresContainer","sml.xlsxRichStruct.structureRow","sml.xlsxRichStruct.keyDefinition","sml.xlsxRichStruct.joinAlgorithm","sml.xlsxRichStruct.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Rich Value Structure part

**What a viewer does with it:** open `rvStructures` only from its parent rvData part, index each `CT_RichValueStructure` row, and zip ordered `CT_Key` definitions with the parallel `CT_Value` list on every rich value instance.

## Packaging

The structure part uses rdRichValueStructure, cannot exist without rvData, and may optionally link forward to rvTypesInfo when a type registry is present.

## Structure rows

`CT_RichValueStructures/@count` governs how many `s` children appear. Each structure names a type token (`@t`) and declares keys (`k/@n`, `k/@t`) whose order defines value alignment on rvData.

## Viewer checklist

1. Traverse from rvData implicit rel.
2. Validate structure counts.
3. Index rows for `@s` lookups.
4. Zip keys with values per rv row.
5. Optionally load rvTypesInfo for flag metadata.
6. Dispatch to type-specific renderers.