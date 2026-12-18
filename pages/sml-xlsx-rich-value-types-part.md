---
id: "sml/xlsx-rich-value-types-part"
title: "SpreadsheetML Rich Value Types part (MS-XLSX §2.1.16)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["rvTypesInfo", "CT_RichValueTypesInfo", "CT_RichValueGlobalType", "CT_RichValueType", "CT_RichValueTypes"]
facts: ["sml.xlsxRichTypes.overview","sml.xlsxRichTypes.partPackaging","sml.xlsxRichTypes.prerequisiteParts","sml.xlsxRichTypes.implicitRelationship","sml.xlsxRichTypes.rootShape","sml.xlsxRichTypes.typeNameMatch","sml.xlsxRichTypes.keyFlagHierarchy","sml.xlsxRichTypes.persistenceSemantics","sml.xlsxRichTypes.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Rich Value Types part

**What a viewer does with it:** optionally load `rvTypesInfo` after structures resolve, merge global and per-type key-flag metadata, and match type names to `structure/@t` before exposing fields in cards or formulas.

## Packaging

The part uses the rdRichValueTypes content type and roots at `rvTypesInfo`. It is optional and links implicitly from the Rich Value Structure part when authors ship a registry.

## Registry layout

`CT_RichValueTypesInfo` may contain a global flag block plus a `types` collection. Each `CT_RichValueType` names a structure token and lists reserved keys whose ShowIn* and Exclude* flags differ from defaults.

## Viewer checklist

1. Resolve rvData and rvStructures.
2. Open rvTypesInfo when the structure part exposes the relationship.
3. Apply global overrides, then per-type rows keyed by structure/@t.
4. Combine registry hints with §2.3.6.1 type behaviors.
5. Ignore contradictory metadata for rendering while preserving unknown rows on save when safe.