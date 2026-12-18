---
id: "sml/xlsx-rich-value-error-types"
title: "SpreadsheetML Error rich values (MS-XLSX §2.3.6.1.3)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["_error", "errorType", "CT_RichValueStructure"]
facts: ["sml.xlsxRichError.overview","sml.xlsxRichError.typeToken","sml.xlsxRichError.requiredErrorType","sml.xlsxRichError.optionalSubType","sml.xlsxRichError.blocked","sml.xlsxRichError.busySimple","sml.xlsxRichError.busyWithTarget","sml.xlsxRichError.calc","sml.xlsxRichError.connect","sml.xlsxRichError.name","sml.xlsxRichError.field","sml.xlsxRichError.spill","sml.xlsxRichError.unknown","sml.xlsxRichError.timeout","sml.xlsxRichError.external","sml.xlsxRichError.fallbackCoexistence","sml.xlsxRichError.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Error rich values

**What a viewer does with it:** map structured `_error` rows to the correct worksheet error token and any companion metadata for spills, services, and external code hosts.

## Core shape

Error structures use `structure/@t` `_error` with a required integer **errorType** key. An optional **subType** integer selects help or diagnostic content but does not replace the primary display mapping.

## errorType catalog

| Code | Display | Notes |
|---:|---|---|
| 4 | `#NAME?` | Unrecognized formula text |
| 8 | `#SPILL!` | Requires **colOffset** and **rwOffset** integers |
| 9 | `#CONNECT!` | Service connection failed |
| 10 | `#BLOCKED!` | Connection blocked by policy |
| 11 | `#UNKNOWN!` | Unsupported rich-value type |
| 12 | `#FIELD!` | Requires **field** string naming the missing key |
| 13 | `#CALC!` | Engine rejected the scenario |
| 14 | `#BUSY!` | Waiting on service data |
| 17 | `#BUSY!` | Also requires **targetValue** (`r`) to the pending row |
| 18 | Service-specific | e.g. language-hosted external code errors |
| 19 | `#TIMEOUT!` | Execution time budget exceeded |

When a fallback literal and structured error disagree, prefer the `errorType` mapping for connected features.

## Viewer checklist

1. Confirm `@t` is `_error`.
2. Read `errorType` and apply the table above.
3. Pull subtype extras (`field`, offsets, `targetValue`) when present.
4. Use `subType` only for help UX, not for the primary token.