---
id: "sml/oi29500-query-tables-connections"
title: "SpreadsheetML query tables and connections: MS-OI29500 notes for Excel behaviour (Part 1 §18.12–§18.13)"
format: "Office Open XML SpreadsheetML (queryTable and connections parts)"
elements: ["deletedField","queryTable","queryTableField","queryTableRefresh","connection","dbPr","olapPr","parameter","s","textField","textFields","textPr","webPr"]
facts: ["sml.oi29500QueryTablesConnections.deletedFieldNameLength","sml.oi29500QueryTablesConnections.queryTableIdentityAndRangeBinding","sml.oi29500QueryTablesConnections.queryTableRefreshFlags","sml.oi29500QueryTablesConnections.queryTableFieldRules","sml.oi29500QueryTablesConnections.queryTableRefreshBounds","sml.oi29500QueryTablesConnections.connectionRequiredAndStringCaps","sml.oi29500QueryTablesConnections.connectionTypeAndInterval","sml.oi29500QueryTablesConnections.connectionVersioningAndSaveData","sml.oi29500QueryTablesConnections.dbPrConnectionCap","sml.oi29500QueryTablesConnections.olapPrLocalAndDrillCount","sml.oi29500QueryTablesConnections.parameterFormulaAndCaps","sml.oi29500QueryTablesConnections.characterValueByParent","sml.oi29500QueryTablesConnections.textFieldsOccurrenceCap","sml.oi29500QueryTablesConnections.textFieldMonotonicPositions","sml.oi29500QueryTablesConnections.textPrSourceAndEncoding","sml.oi29500QueryTablesConnections.textPrDelimitersAndSeparators","sml.oi29500QueryTablesConnections.webPrUrlAndXmlRules"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML query tables and connections

**What a viewer does with it:** interpret query-table bindings, refresh counters, connection metadata, and text/web import options using Excel's length caps, required flags, and parent-dependent rules.

## Query tables, fields, and refresh state

On `queryTable`, `@name` is mandatory, unique, and bounded to 1–255 characters, while `@connectionId` must be positive and resolve to an external data connection. Converting spaces in `@name` to underscores links the query table to a matching `definedName` that gives its worksheet footprint; if attached to a Table object, that `definedName` must exist and cover the identical range. Turning on `@firstBackgroundRefresh` demands `@backgroundRefresh="true"`, and `@removeDataOnSave` has no effect when `@refreshOnLoad` is false.

Inside `queryTableRefresh`, `unboundColumnsLeft` and `unboundColumnsRight` stay below 16384, `minimumVersion` spans 0–31, and `nextId` caps at 65535 (with every `queryTableField/@id` staying below `nextId` when `fieldWrappedId="false"`). Each `deletedField/@name` spans 1–255 characters. On `queryTableField`, `@name` allows 0–255 characters, `@tableColumnId` must be 0 for plain worksheet ranges, `@clipped="true"` and `@rowNumbers="true"` both require `@dataBound="true"`, and `@fillFormulas="true"` requires `@dataBound="false"`.

## External connections, database/OLAP properties, and parameters

Excel requires both `connection/@name` (1–255 characters) and `connection/@type`, and caps `@description`, `@singleSignOnId`, `@odcFile`, and `@sourceFile` at 255 characters. Setting `@interval="0"` turns off timed refresh just like omitting it, with a ceiling of 32767. Nine type slots are assumed, with codes 3 (file-based database), 8, and 9 unused. `@reconnectionMethod` is inactive when `@onlyUseConnectionFile="true"`; `@refreshedVersion` and `@minRefreshableVersion` cover PivotCaches alongside QueryTables; `@saveData` serves query tables only and pairs false with `@refreshFileOnLoad="true"`.

`dbPr/@connection` caps at 65535 characters. On `olapPr`, `@local="true"` mandates `@localConnection`, and `@rowDrillCount` stays within 1–1048576. On `parameter`, `@cell` carries a non-empty `ST_Formula` expression (mandatory when `@parameterType="cell"`), `@name` and `@string` cap at 255 characters, and `@prompt` caps at 65535. The `s` element switches role and cap by parent: HTML table name (max 255) under `tables`, versus metadata string entry (max 65535) under `metadataStrings`.

## Text and web import properties

`textPr` requires a `textFields` child holding at most 2001 `textField` items whose `@position` values lie in `0..2147483647` and never decrease. `@firstRow` also caps at 2147483647. `@sourceFile` lacks an empty default, spans 1–218 characters, and becomes mandatory when `@prompt="false"`. In Office 2010 builds (including Server and SP1), `@characterSet` is disregarded so `@codePage` remains active. When `@delimited="false"`, all delimiter attributes (`comma`, `delimiter`, `semicolon`, `space`, `tab`) are skipped. `@decimal` and `@thousands` expect one ANSI character (`<= 255`); matching comma-decimal and dot-thousands across system and import settings turns `"123,123.45"` into text.

On `webPr`, `@sourceData` instructs Office to load XML from the `WebQuerySourceHRef` target inside the fetched HTML. `@url` must be 1–230 characters: mandatory when parent `connection/@deleted="false"` (for both `@xml="true"` and `@xml="false"`), and disallowed when `@xml="false"` alongside `connection/@deleted="true"`.

## Viewer checklist

- Bind `queryTable/@name` (spaces swapped to `_`) to its `definedName`, and verify parity with any linked Table range.
- Enforce `queryTableField/@dataBound` couplings and keep `tableColumnId` at 0 outside Table objects.
- Treat `connection/@name` and `connection/@type` as mandatory, interpret `@interval="0"` as manual refresh, and switch `s/@v` limits by parent element.
- Require `textFields` inside `textPr`, keep `textField/@position` non-decreasing, and gate `webPr/@url` on parent `connection/@deleted` and `@xml`.
