---
id: "sml/xlsx-rich-value-data-part"
title: "SpreadsheetML Rich Value Data part (MS-XLSX §2.1.10)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["rvData", "CT_RichValueData", "CT_RichValue", "CT_RichValueFallback", "CT_RichValueBlock"]
facts: ["sml.xlsxRichData.overview","sml.xlsxRichData.partPackaging","sml.xlsxRichData.coreCoRequirement","sml.xlsxRichData.outgoingImplicitGraph","sml.xlsxRichData.rvDataContainer","sml.xlsxRichData.richValueRow","sml.xlsxRichData.typedValueIndexes","sml.xlsxRichData.metadataBinding","sml.xlsxRichData.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Rich Value Data part

**What a viewer does with it:** locate `rvData` from workbook metadata, require the paired structure part, validate `CT_RichValueData/@count`, and join each `CT_RichValue` row to its structure index before resolving typed `a`/`r`/`spb` slots.

## Packaging

The part uses the rdRichValue content type, roots at `rvData`, and is reached through an implicit metadata relationship. Optional siblings (arrays, supporting bags, web image SRD, rich value rels) hang off the same data part when those payloads exist.

## Payload model

Each `CT_RichValue` carries a structure index (`@s`), parallel `v` values, and an optional fallback string. Worksheet `XLRICHVALUE` metadata and `@vm` attributes point back into this list.

## Viewer checklist

1. Metadata → rvData.
2. Load rvStructures (required).
3. Validate counts and zip keys with values.
4. Resolve index-typed slots into sibling parts.
5. Map metadata rvb or worksheet @vm to rv indices.
6. Fall back to `fb` when types are unknown.