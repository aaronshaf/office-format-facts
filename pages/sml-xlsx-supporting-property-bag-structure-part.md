---
id: "sml/xlsx-supporting-property-bag-structure-part"
title: "SpreadsheetML Supporting Property Bag Structure part (MS-XLSX §2.1.15)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["spbStructures", "CT_SupportingPropertyBagStructures", "CT_SupportingPropertyBagStructure", "CT_SupportingPropertyBagKey"]
facts: ["sml.xlsxSpbStruct.overview","sml.xlsxSpbStruct.partPackaging","sml.xlsxSpbStruct.packageCoexistence","sml.xlsxSpbStruct.structuresContainer","sml.xlsxSpbStruct.structureRow","sml.xlsxSpbStruct.keyDefinition","sml.xlsxSpbStruct.joinAlgorithm","sml.xlsxSpbStruct.roundTrip","sml.xlsxSpbStruct.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Supporting Property Bag Structure part

**What a viewer does with it:** open `spbStructures` from the data part, build a zero-based structure table, and supply key names and value types while zipping each bag’s `v` children.

## Packaging

The structure part uses rdSupportingPropertyBagStructure and MUST ship together with rvData, rvStructures, and the supporting-bag data part.

## Structure rows

Each `s` row lists ordered `k` elements. Key names are case sensitive and unique within the row; type tokens default to scalar d when omitted.

## Viewer checklist

1. Open from supportingPropertyBags.
2. Validate structures count.
3. Index rows in document order.
4. For each bag fetch row s.
5. Zip k with v values.
6. Follow spb or spba indirection.
7. Hand maps to underscore key handlers.