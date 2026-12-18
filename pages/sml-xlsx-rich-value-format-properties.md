---
id: "sml/xlsx-rich-value-format-properties"
title: "SpreadsheetML rich value format properties (MS-XLSX §2.3.6.4)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["CT_RichFormatProperties", "CT_RichFormatProperty", "IsHeroFlag", "IsTitleFlag", "_Format"]
facts: ["sml.xlsxRichFmtProp.overview","sml.xlsxRichFmtProp.formatKeyLinkage","sml.xlsxRichFmtProp.propertyRegistry","sml.xlsxRichFmtProp.propertyShape","sml.xlsxRichFmtProp.typeTokens","sml.xlsxRichFmtProp.isHeroFlag","sml.xlsxRichFmtProp.isTitleFlag","sml.xlsxRichFmtProp.isPrimaryFlag","sml.xlsxRichFmtProp.isSecondaryFlag","sml.xlsxRichFmtProp.isFooterFlag","sml.xlsxRichFmtProp.isCellDisplayFlag","sml.xlsxRichFmtProp.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML rich value format properties

**What a viewer does with it:** decode boolean layout flags on rich-value fields through the `_Format` → `CT_RichStyle` → `rpv` chain.

## Registry

`richProperties` lists named format properties with typed schemas (`b`, `n`, `i`, `s`). `rpv/@i` selects which registry row supplies a value on a given style.

## Layout flags

Named boolean properties include hero image, title, primary, secondary, footer, and in-cell display markers. True values steer card hierarchy and grid previews.

## Viewer checklist

1. Load `richProperties` before `rpv` rows.
2. Resolve `_Format` bags for each rich value.
3. Evaluate Is* flags per mapped field.
4. Combine with `dxfid` differential formatting.
5. Use neutral defaults when flags are absent or false.