---
id: "sml/xlsx-rich-value-special-keys-flags"
title: "SpreadsheetML rich-value special keys and flags (MS-XLSX §2.3.6.3)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["CT_RichValueGlobalType", "CT_RichValueType", "_Format", "_DisplayString", "ShowInCardView"]
facts: ["sml.xlsxRichSpecKeys.overview","sml.xlsxRichSpecKeys.attributionDisplayProvider","sml.xlsxRichSpecKeys.captionAndLabelBags","sml.xlsxRichSpecKeys.formatFlagsIcon","sml.xlsxRichSpecKeys.classificationAndCrid","sml.xlsxRichSpecKeys.selfKeyPersistence","sml.xlsxRichSpecKeys.rvRelPrefix","sml.xlsxRichSpecKeys.flagCatalog","sml.xlsxRichSpecKeys.absentFlagDefault","sml.xlsxRichSpecKeys.typeMetadataSources","sml.xlsxRichSpecKeys.unknownTypePersistence","sml.xlsxRichSpecKeys.crossTypeDisplayString","sml.xlsxRichSpecKeys.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML rich-value special keys and flags

**What a viewer does with it:** apply reserved underscore keys and per-key visibility flags before rendering connected-data cards or exposing fields to formulas.

## Reserved keys

Keys whose names start with a non-alphanumeric ASCII symbol carry cross-cutting behavior. Common patterns include:

- Presentation bags (**_Display**, **_ViewInfo**, **_Provider**)
- Captions (**_DisplayString**, **_SubLabel**, **_CanonicalPropertyNames**)
- Formatting and visibility (**_Format**, **_Flags**, **_Icon**)
- Policy and identity (**_ClassificationId**, **_CRID**)
- Whole-value anchor (**_Self**, memory-only)

## Relationships

Keys prefixed with **_rvRel** reference `CT_RichValueRelRelationship` records instead of supporting bags.

## Flags

Five flags govern UI and persistence: **ShowInCardView**, **ShowInDotNotation**, **ShowInAutoComplete**, **ExcludeFromFile**, and **ExcludeFromCalcComparison**. Missing flags default to **false** unless the rich-value type lists another default.

## Type metadata

Merge **CT_RichValueGlobalType** with the **CT_RichValueType** row whose name matches `structure/@t`. Unrecognized type rows round-trip; contradictory rows should be dropped.

## Viewer pipeline

Resolve underscore keys first, load type metadata, apply flags, then render type-specific required fields. Preserve **_CRID** on unknown types and omit **_Self** when saving.