---
id: "sml/xlsx-rich-value-rels-part"
title: "SpreadsheetML Rich Value Rels part (MS-XLSX §2.1.21)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["richValueRels", "CT_RichValueRels", "CT_RichValueRelRelationship", "_rvRel"]
facts: ["sml.xlsxRichRels.overview","sml.xlsxRichRels.partPackaging","sml.xlsxRichRels.prerequisiteParts","sml.xlsxRichRels.implicitRelationship","sml.xlsxRichRels.relListShape","sml.xlsxRichRels.rvRelKeyPrefix","sml.xlsxRichRels.localImageBinding","sml.xlsxRichRels.opcResolution","sml.xlsxRichRels.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Rich Value Rels part

**What a viewer does with it:** load `richValueRels` from the Rich Value Data part, build a zero-based rel index table, and dereference `_rvRel`-prefixed keys to OPC targets such as local images.

## Packaging

The part uses the richValueRel content type (2022 richvaluerel namespace) and lists `rel` children with required relationship ids.

## Key wiring

Integer fields on structure rows that use the `_rvRel` prefix select entries in document order. Local Image types bind LocalImageIdentifier through `_rvRel:LocalImageIdentifier`.

## Viewer checklist

1. Require rvData and rvStructures.
2. Follow the data-part implicit richValueRel relationship.
3. Parse rel rows in order; resolve each r:id via OPC.
4. Map structure keys with the _rvRel prefix through the index vector.
5. Apply the relevant §2.3.6.1 type handler after the target part opens.