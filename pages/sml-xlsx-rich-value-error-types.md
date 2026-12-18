---
id: "sml/xlsx-rich-value-error-types"
title: "SpreadsheetML Error rich values (MS-XLSX §2.3.6.1.3, §2.3.6.1.3.1–§2.3.6.1.3.10)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_error", "errorType", "subType", "field", "colOffset", "rwOffset", "targetValue", "CT_RichValueStructure"]
facts: ["sml.xlsxRichError.overview","sml.xlsxRichError.typeToken","sml.xlsxRichError.requiredErrorType","sml.xlsxRichError.optionalSubType","sml.xlsxRichError.blocked","sml.xlsxRichError.busy","sml.xlsxRichError.busyTargetValue","sml.xlsxRichError.calc","sml.xlsxRichError.connect","sml.xlsxRichError.name","sml.xlsxRichError.field","sml.xlsxRichError.spill","sml.xlsxRichError.unknown","sml.xlsxRichError.timeout","sml.xlsxRichError.external","sml.xlsxRichError.codeTable","sml.xlsxRichError.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Error rich values

**What a viewer does with it:** map a structured `_error` row to the painted worksheet token and any companion keys for spills, missing fields, and pending remote rows.

## Core shape

Error structures use `structure/@t` `_error` with a required integer `errorType`. An optional `subType` integer selects help copy; it never replaces the primary display mapping.

## errorType catalog

| Code | Display | Extra keys |
|---:|---|---|
| 4 | `#NAME?` | — |
| 8 | `#SPILL!` | `colOffset` (i), `rwOffset` (i) |
| 9 | `#CONNECT!` | — |
| 10 | `#BLOCKED!` | — |
| 11 | `#UNKNOWN!` | — |
| 12 | `#FIELD!` | `field` (s) |
| 13 | `#CALC!` | — |
| 14 | `#BUSY!` | — |
| 17 | `#BUSY!` | `targetValue` (r) |
| 18 | Service-specific (Python hosts paint `#PYTHON!`) | — |
| 19 | `#TIMEOUT!` | — |

Use `colOffset` / `rwOffset` to size a spill obstruction overlay. Echo `field` in UI copy. Follow `targetValue` to the nested row still in flight.

## Viewer checklist

1. Confirm `@t` is `_error`.
2. Read `errorType` and apply the table above.
3. Pull subtype extras only for codes 8, 12, and 17.
4. Use `subType` only for help UX, not for the painted token.
