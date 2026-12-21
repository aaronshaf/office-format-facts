---
id: "sml/xlsx-rich-value-styles-part"
title: "SpreadsheetML Rich Styles part (MS-XLSX §2.1.13)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["richStyleSheet", "CT_RichStylesheet", "CT_RichStyles", "CT_RichStyle", "dxfs"]
facts: ["sml.xlsxRichStyles.overview","sml.xlsxRichStyles.partPackaging","sml.xlsxRichStyles.prerequisiteParts","sml.xlsxRichStyles.implicitRelationship","sml.xlsxRichStyles.stylesheetChildren","sml.xlsxRichStyles.richStylesCollection","sml.xlsxRichStyles.dxfIndex","sml.xlsxRichStyles.formatBagWiring","sml.xlsxRichStyles.propertyValueBinding","sml.xlsxRichStyles.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Rich Styles part

**What a viewer does with it:** load the shared `richStyleSheet` lookup after rich-value and supporting-bag parts resolve, then map `_Format` bags to `CT_RichStyle` rows.

## Prerequisites

Rich styles appear only when rvData, rvStructures, and both supporting-property-bag parts are present. The styles part is linked implicitly from supporting-bag data.

## Sheet layout

`CT_RichStylesheet` may contain differential formats (`dxfs`), a property dictionary (`richProperties`), and style rows (`richStyles` / `rSty`).

## Field wiring

`_Format` supporting bags bind inner rich-value key names to zero-based `CT_RichStyle` indices. Each style may reference a `dxfid` and optional `rpv` property values.

## Viewer checklist

1. Verify prerequisite parts.
2. Open `richStyleSheet` through the supporting-bag relationship.
3. Parse `dxfs` and `richProperties` before styles.
4. Walk `_Format` bags per rich value.
5. Apply differential formats and layout properties when painting cards.