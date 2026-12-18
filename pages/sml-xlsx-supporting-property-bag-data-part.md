---
id: "sml/xlsx-supporting-property-bag-data-part"
title: "SpreadsheetML Supporting Property Bag Data part (MS-XLSX §2.1.14)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["supportingPropertyBags", "CT_SupportingPropertyBags", "CT_SupportingPropertyBagData", "CT_SupportingPropertyBag", "CT_SupportingPropertyBagValue"]
facts: ["sml.xlsxSpbData.overview","sml.xlsxSpbData.partPackaging","sml.xlsxSpbData.packageCoexistence","sml.xlsxSpbData.rootLayout","sml.xlsxSpbData.bagDataContainer","sml.xlsxSpbData.singleBag","sml.xlsxSpbData.indexedValueTypes","sml.xlsxSpbData.arrayStorage","sml.xlsxSpbData.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Supporting Property Bag Data part

**What a viewer does with it:** follow the implicit relationship from Rich Value Data, parse `supportingPropertyBags`, index each `spb` row, and join values with keys from the structure part before interpreting underscore display metadata.

## Packaging

The part uses the rdSupportingPropertyBag content type and appears only when rich values need supporting bags. It MUST accompany rvData, rvStructures, and the structure part in the same package.

## Bag table

`spbData` holds the authoritative bag list with a required count. Optional `spbArrays` stores array payloads referenced through spba-typed keys.

## Viewer checklist

1. Open from rvData.
2. Validate spbData count.
3. Index bags in order.
4. Load structure row s per bag.
5. Zip keys with v children.
6. Resolve spb or spba hops (arrays live under spbArrays).
7. Hand resolved maps to underscore key handlers.