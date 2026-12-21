---
id: "sml/oi29500-external-links"
title: "SpreadsheetML external links and volatile dependencies: MS-OI29500 notes for Excel behaviour (Part 1 §18.14–§18.15)"
format: "Office Open XML SpreadsheetML (externalLink and volatileDependencies parts)"
elements: ["cell","ddeItem","ddeLink","definedName","externalLink","oleItem","oleLink","row","sheetData","sheetName","sheetNames","val","value","values","main","stp","tp","tr"]
facts: ["sml.oi29500ExternalLinks.externalLinkContentModel","sml.oi29500ExternalLinks.sheetNamesAndSheetNameCaps","sml.oi29500ExternalLinks.externalDefinedNameRules","sml.oi29500ExternalLinks.externalSheetDataAndRowOrder","sml.oi29500ExternalLinks.externalCellConstraints","sml.oi29500ExternalLinks.ddeLinkServiceAndTopicBounds","sml.oi29500ExternalLinks.ddeItemNameAndOleTopic","sml.oi29500ExternalLinks.ddeValuesMatrixBounds","sml.oi29500ExternalLinks.ddeValueAndValCaps","sml.oi29500ExternalLinks.oleLinkProgIdAndTargetCap","sml.oi29500ExternalLinks.oleItemNonEmptyName","sml.oi29500ExternalLinks.volMainFirstLength","sml.oi29500ExternalLinks.volStpLengthAndWhitespace","sml.oi29500ExternalLinks.volStpCubeAndRtdRoles","sml.oi29500ExternalLinks.volTopicValueLength","sml.oi29500ExternalLinks.volReferenceSheetIdBounds"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML external links and volatile dependencies

**What a viewer does with it:** decode cached external workbooks, DDE/OLE link records, and volatile Cube/RTD dependency tables under Excel's payload requirements, combined string caps, and ordering rules.

## External workbook links and cached sheet data

Every `externalLink` root must include one link payload (`externalBook`, `ddeLink`, or `oleLink`), and Excel allows an optional `extLst` directly afterward rather than treating it as mutually exclusive. Under `externalBook`, `sheetNames` permits up to 65534 `sheetName` children; `@val` enforces a 31-character cap on load, although some save flows emit up to 252 characters.

External `definedName` entries follow SpreadsheetML name syntax (Part 1 §18.17.2.5), constrain `@sheetId` to `0..65533`, and require `@refersTo` to be a valid formula referencing cells inside the same external workbook. On `sheetData`, `@sheetId` is zero-based across `0..65533`, and child `row` elements appear in ascending order with `@row` capped at 1048576. Each cached `cell` mandates `@r` inside its enclosing row, forbids `@t="s"` (no shared string lookup), and reads `@vm` as a 1-based index into `valueMetadata`.

## DDE and OLE link structures

On `ddeLink`, `@ddeService` spans 1–255 characters, `@ddeTopic` caps at 255, and their concatenation stays strictly below 255 (at most 254 characters) while allowing at most one ordered `[`…`]` bracket pair. `ddeItem/@name` spans 1–255 characters; `@ole="true"` flags the item as naming the data-source topic (typically `StdDocumentName`). Inside `values`, `@cols` stays in `1..16384`, `@rows` stays in `1..1048576`, and child `value` elements fill `rows * cols` slots in row-major order. Cached `val` text caps at 32767 characters and honors `xml:space` per XML 1.0 rules.

On `oleLink`, `@progId` spans 1–255 characters, and `@progId` plus the linked relationship target cannot exceed 254 characters together. On `oleItem`, `@name` caps at 255 characters, and a zero-length `@name` blocks Excel from opening the file.

## Volatile dependencies (Cube and RTD)

`main/@first` requires 1–255 characters. Each `stp` subtopic caps at 255 characters and respects `xml:space` per XML 1.0 rules. For Cube functions, each topic holds a single `stp`, where `"0"` signals unrefreshed dependent cells. For `RTD`, an empty first `stp` selects local execution, a non-empty first `stp` names the server, and later `stp` children list topic arguments. Cached topic text (`tp/v`) caps at 32767 characters, and `tr/@s` spans `1..65534`.

## Viewer checklist

- Require a link payload inside `externalLink` while permitting a trailing `extLst`.
- Enforce zero-based `0..65533` sheet IDs, ascending rows, mandatory row-local `cell/@r`, and no `@t="s"` on external caches.
- Check combined length caps on `ddeService` + `ddeTopic` (`<= 254`) and `progId` + relationship target (`<= 254`), and reject empty `oleItem/@name`.
- Decode `stp` entries according to Cube refresh semantics versus RTD server/topic lists, and bound `tr/@s` to `1..65534`.
