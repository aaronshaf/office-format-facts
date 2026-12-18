---
id: "sml/xlsx-rich-value-source-attribution"
title: "SpreadsheetML SourceAttribution rich values (MS-XLSX §2.3.6.1.9)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_sourceattribution", "CT_RichValueStructure", "_hyperlink"]
facts: ["sml.xlsxRichSrcAttr.overview","sml.xlsxRichSrcAttr.typeToken","sml.xlsxRichSrcAttr.requiredSource","sml.xlsxRichSrcAttr.optionalLicense","sml.xlsxRichSrcAttr.hyperlinkNestingRules","sml.xlsxRichSrcAttr.listedKeyFlags","sml.xlsxRichSrcAttr.otherKeyFlagDefaults","sml.xlsxRichSrcAttr.imageUrlAttributionRef","sml.xlsxRichSrcAttr.webImageSpbAttribution","sml.xlsxRichSrcAttr.stringVsReferenceDisplay","sml.xlsxRichSrcAttr.minimumCardinality","sml.xlsxRichSrcAttr.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML SourceAttribution rich values

**What a viewer does with it:** show where connected cell data came from, optionally with usage-rights text, whether producers stored plain strings or nested hyperlink structures.

## Type identification

Records use `structure/@t` of `_sourceattribution`. Every conformant row includes a **Source** key. The optional usage-rights key (see `sml.xlsxRichSrcAttr.optionalLicense`) is not required.

## Source and usage-rights typing

Both keys accept either a string (`s`) or a reference (`r`) to another rich-value row. When the reference target is a hyperlink card (`_hyperlink`), resolve **Address** for the target and **Text** for the visible label using the same rules as standalone hyperlinks.

## Key flags

The Source and usage-rights keys follow the flag definitions in their type section. Any additional keys on the structure default to showing in card view, dot notation, and autocomplete unless type metadata overrides them.

## Cross references from images

Image URL cards may point an **Attribution** key at a nested `_sourceattribution` row. Web image cards can alternatively use a supporting property bag index for attribution; viewers should support both packaging styles.

## Viewer pipeline

Confirm the type token, read Source (required), read the optional usage-rights key when present, apply hyperlink nesting rules for `r` values, and honor upstream keys on entity or image cards that reference the provenance row.