---
id: "sml/xlsx-rich-value-hyperlink"
title: "SpreadsheetML Hyperlink rich values (MS-XLSX §2.3.6.1.5)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_hyperlink", "CT_RichValueStructure", "_sourceattribution"]
facts: ["sml.xlsxRichHyperlink.overview","sml.xlsxRichHyperlink.typeToken","sml.xlsxRichHyperlink.requiredAddress","sml.xlsxRichHyperlink.optionalText","sml.xlsxRichHyperlink.listedKeysExemptFromOtherFlags","sml.xlsxRichHyperlink.otherKeyFlagDefaults","sml.xlsxRichHyperlink.extraKeysAllowed","sml.xlsxRichHyperlink.nestedFromSourceAttribution","sml.xlsxRichHyperlink.stringBranchVsReference","sml.xlsxRichHyperlink.noMandatoryFallback","sml.xlsxRichHyperlink.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Hyperlink rich values

**What a viewer does with it:** render navigation targets packaged inside the rich-value graph, including when provenance cards reference hyperlink rows indirectly.

## Type identification

Records use `structure/@t` of `_hyperlink`. **Address** (type `s`) is required; **Text** (type `s`) is optional caption text.

## Key flags

Address and Text follow the Hyperlink type rules. Any additional keys inherit **false** defaults for ShowInCardView, ShowInDotNotation, and ShowInAutoComplete unless type metadata overrides them.

## Nesting from SourceAttribution

SourceAttribution rows may store Source or the optional usage-rights key as plain strings (`s`) or references (`r`). When `r` resolves to `_hyperlink`, read Address for the target and Text for the label using the same pipeline as top-level hyperlink cards.

## Viewer checklist

1. Confirm `_hyperlink` on `@t`.
2. Require Address; use Text when present for the label.
3. Hide extension keys from card chrome by default.
4. When resolving nested references, dereference rvData indices before reading keys.