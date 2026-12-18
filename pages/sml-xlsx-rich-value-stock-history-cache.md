---
id: "sml/xlsx-rich-value-stock-history-cache"
title: "SpreadsheetML stock history cache rich values (MS-XLSX §2.3.6.1.10)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_stockhistorycache", "CT_RichValueStructure"]
facts: ["sml.xlsxRichStockCache.overview","sml.xlsxRichStockCache.typeToken","sml.xlsxRichStockCache.ephemeralPersistence","sml.xlsxRichStockCache.performanceRole","sml.xlsxRichStockCache.optionalPresence","sml.xlsxRichStockCache.entityRelationship","sml.xlsxRichStockCache.saveDiscardPolicy","sml.xlsxRichStockCache.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML stock history cache rich values

**What a viewer does with it:** optionally accelerate historical stock charts using cached service data without treating the cache as authoritative workbook state.

## Type identification

Producers tag cache rows with `structure/@t` equal to `_stockhistorycache`.

## Volatility

The cache mirrors historical quotes that the connected data service can return again. Implementations may drop these rows on save because persistence is not required for conformance.

## Viewer behavior

Use cached key values when they are present to improve responsiveness, especially offline. When a saved workbook no longer contains the cache row, refresh history from the service instead of reporting corruption. Join caches to linked-entity cards through reference keys on the parent structure when producers wire them together.