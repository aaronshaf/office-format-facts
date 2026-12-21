---
id: "sml/xlsx-rich-value-supporting-property-bags"
title: "SpreadsheetML supporting property bags (MS-XLSX §2.3.6.2)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["supportingPropertyBags", "spbStructures", "CT_SupportingPropertyBag", "spb", "spba"]
facts: ["sml.xlsxRichSpb.overview","sml.xlsxRichSpb.complexTypes","sml.xlsxRichSpb.attachedToRichValues","sml.xlsxRichSpb.partPackaging","sml.xlsxRichSpb.indexResolution","sml.xlsxRichSpb.spbaArrays","sml.xlsxRichSpb.selfReferenceSemantics","sml.xlsxRichSpb.orderKey","sml.xlsxRichSpb.richStylesDependency","sml.xlsxRichSpb.nestedBagChains","sml.xlsxRichSpb.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML supporting property bags

**What a viewer does with it:** resolve side tables keyed by `spb` and `spba` rich-value types, then follow nested bags used by underscore special keys.

## Model

Each bag index pairs a **structure** row (key names) with a **data** row (values). Rich-value keys may point at bag indices when they need structured metadata instead of scalars.

## Parts

Load **Supporting Property Bag Structure** before **Supporting Property Bag Data**. Both use the richdata2 vocabulary namespace path under the Microsoft schema host.

## Lookup

For a key typed `spb`, read the zero-based index, fetch the matching `spbStructures` entry, then read values from the same index in `supportingPropertyBags`. Never infer key order without the structure table.

## Special bag keys

- **^Order** — string array that may reorder rich-value fields for display.
- **_Self** — refers to the whole rich value; expect it only in memory and absent on save.

## Styles

The Rich Styles part depends on supporting-bag data. **_Format** bags map field names to `CT_RichStyle` indices on `richStyleSheet`.

## Viewer pipeline

Resolve both bag parts, dereference each `spb`/`spba` index, honor **^Order**, follow **_Format** into styles, and handle nested bags such as **_Flags** or **_SubLabel** when building cards.