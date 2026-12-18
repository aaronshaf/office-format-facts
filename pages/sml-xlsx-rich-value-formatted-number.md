---
id: "sml/xlsx-rich-value-formatted-number"
title: "SpreadsheetML Formatted Number rich values (MS-XLSX §2.3.6.1.4)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_formattednumber", "CT_RichValueStructure", "CT_RichValueFallback", "_Format"]
facts: ["sml.xlsxRichFmtNum.overview","sml.xlsxRichFmtNum.typeToken","sml.xlsxRichFmtNum.numericOnFallback","sml.xlsxRichFmtNum.requiredFormatKey","sml.xlsxRichFmtNum.formatBagSemantics","sml.xlsxRichFmtNum.specialKeyPrefixRule","sml.xlsxRichFmtNum.extraKeysAllowed","sml.xlsxRichFmtNum.otherKeyFlagDefaults","sml.xlsxRichFmtNum.distinctFromPlainNumber","sml.xlsxRichFmtNum.spbPartWiring","sml.xlsxRichFmtNum.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Formatted Number rich values

**What a viewer does with it:** show numeric magnitudes with rich-style formatting driven by supporting property bags rather than only worksheet xf records.

## Type identification

Records use `structure/@t` of `_formattednumber`. The arithmetic value lives on **CT_RichValueFallback** for the same rich-value index.

## Required _Format key

Every conformant structure includes **_Format** typed **spb**, indexing a supporting property bag. That bag lists which inner rich-value keys map to which **CT_RichStyle** rows on `richStyleSheet`.

## Supporting property bags

Resolve bag structures and payloads (`spbStructures`, `supportingPropertyBags`) before loading styles. The `_Format` key is a special key under §2.3.6.3 and must reference spb-typed data, not a free-form user string.

## Viewer checklist

1. Confirm `_formattednumber` on `@t`.
2. Read the numeric fallback for magnitude.
3. Require `_Format` spb and walk to CT_RichStyle indices.
4. Apply rich styles when painting the cell or card.
5. Treat other keys with generic rich-value visibility defaults unless overridden.