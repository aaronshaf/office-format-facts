---
id: "odf/openformula-lookup-functions"
title: "OpenFormula lookup functions (ODF 1.4 §6.14)"
format: "ods"
elements: ["ADDRESS","CHOOSE","GETPIVOTDATA","HLOOKUP","VLOOKUP","INDEX","INDIRECT","LOOKUP","MATCH","MULTIPLE.OPERATIONS","OFFSET"]
facts: ["odf.of.lookup.address","odf.of.lookup.choose","odf.of.lookup.getpivotdata","odf.of.lookup.hlookup","odf.of.lookup.vlookup","odf.of.lookup.index","odf.of.lookup.indirect","odf.of.lookup.lookup","odf.of.lookup.match","odf.of.lookup.multipleOperations","odf.of.lookup.offset","odf.of.lookup.ascendingApproximateMatch","odf.of.lookup.exactAndDescendingMatch","odf.of.lookup.hostSearchCriteria","odf.of.lookup.volatileLookupRefs","odf.of.lookup.lookupErrorOutcomes","odf.of.lookup.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenFormula lookup functions

**What a viewer does with it:** evaluate §6.14 lookup functions so references, pivot extracts, sorted searches, dynamic offsets, and data-table substitutions in ODS formulas match OpenFormula semantics, including host-controlled wildcard behavior and volatile dynamic references.

## Reference builders (§6.14.2, §6.14.3, §6.14.6, §6.14.7, §6.14.11)

`odf.of.lookup.address`: `ADDRESS` turns a row, column, optional abs mode 1–4, A1-style flag, and sheet into text without bracket wrappers. A1 mode uses a dot before the cell part when a sheet is named; R1C1 mode uses exclamation.

`odf.of.lookup.choose`: `CHOOSE` picks a 1-based index into value arguments, errors on out-of-range indices, and evaluates only the chosen branch.

`odf.of.lookup.index`: `INDEX` reads a cell or returns row, column, or whole-area slices when a coordinate is 0 or omitted; multi-area sources need `AreaNumber`.

`odf.of.lookup.indirect`: `INDIRECT` parses text to a reference, honors A1 versus R1C1, accepts dot or exclamation sheet separators for interoperability, is volatile, and yields `#REF!` when the text is not a valid reference.

`odf.of.lookup.offset`: `OFFSET` shifts a base reference, optionally resizes it, must stay inside the sheet with positive height and width, is volatile, and can error with `#REF!` or `#VALUE!` when limits are violated.

## Pivot and table lookups (§6.14.4, §6.14.5, §6.14.12)

`odf.of.lookup.getpivotdata`: `GETPIVOTDATA` has preferred syntax (data field, table reference, field and member pairs) and alternative syntax (table then constraint text). It targets the correct data pilot, respects page-field selection, and errors on ambiguous aggregates.

`odf.of.lookup.hlookup`: `HLOOKUP` searches the first row for a key and returns a value from row `Row`, using sorted approximate match by default or linear exact match when `RangeLookup` is false.

`odf.of.lookup.vlookup`: `VLOOKUP` is the column analogue: first-column search with the same approximate versus exact split and `#N/A` on failed exact scans.

## Vector search (§6.14.8, §6.14.9)

`odf.of.lookup.lookup`: `LOOKUP` requires a sorted search vector, supports two-parameter table mode or three-parameter vector mode, and applies last-wins tie breaking.

`odf.of.lookup.match`: `MATCH` returns a 1-based position in a row or column for `MatchType` 1 (ascending), 0 (exact), or -1 (descending), with case-insensitive text comparisons.

## Shared lookup behavior (§6.14.5, §6.14.8, §6.14.9, §6.14.12, §3.4)

`odf.of.lookup.ascendingApproximateMatch`: approximate lookups assume ascending order, break ties toward the last equal key, return `#N/A` when text keys match numeric cells, and leave unsorted approximate HLOOKUP and VLOOKUP implementation-defined.

`odf.of.lookup.exactAndDescendingMatch`: exact table mode scans for equality; `MatchType` 0 needs no sort; `MatchType` -1 needs descending order.

`odf.of.lookup.hostSearchCriteria`: host flags for regular expressions, wildcards, and whole-cell criteria can change whether lookup keys match.

`odf.of.lookup.volatileLookupRefs`: `INDIRECT` and `OFFSET` are volatile and should force recalculation when inputs or sheet geometry change.

`odf.of.lookup.lookupErrorOutcomes`: distinguish `#N/A` misses, `#REF!` from bad dynamic references, and `#VALUE!` from invalid `OFFSET` sizing.

## Data tables (§6.14.10)

`odf.of.lookup.multipleOperations`: `MULTIPLE.OPERATIONS` evaluates a formula while substituting row and column driver references throughout the dependency tree, queuing nested calls in order.

## Viewer checklist

`odf.of.lookup.viewerChecklist` (inferred): confirm sort mode before approximate lookups; keep ADDRESS, INDIRECT, and OFFSET consistent on reference style; treat dynamic lookups as volatile; align host search flags; short-circuit `CHOOSE` and propagate MULTIPLE.OPERATIONS substitutions through dependents.