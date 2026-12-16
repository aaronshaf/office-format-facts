---
id: "sml/external-links-names-connections"
title: "SpreadsheetML external links, defined names, connections, and query tables"
format: "xlsx"
elements: ["externalReferences","externalReference","externalLink","externalBook","sheetDataSet","ddeLink","oleLink","definedNames","definedName","connections","connection","dbPr","olapPr","webPr","textPr","queryTable","webPublishing","webPublishItems","workbookPr"]
facts: ["sml.extlink.externalReferencesIndex","sml.extlink.externalBookCache","sml.extlink.ddeAndOleLinks","sml.extlink.definedNamesScope","sml.extlink.builtinXlnmNames","sml.extlink.definedNameFlags","sml.extlink.connectionsPart","sml.extlink.connectionSubElements","sml.extlink.queryTablesPart","sml.extlink.webPublishing","sml.extlink.externalRelTargetMode","sml.extlink.securityNoAutoFetch","sml.extlink.updateLinksPolicy","sml.extlink.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML external links, defined names, connections, and query tables

**What a viewer does with it:** map 1-based `[n]` external formula prefixes via `workbook.xml` `externalReferences` to cached `externalBook/sheetDataSet` values, scope `definedName` entries by `@localSheetId` (including built-in `_xlnm.*` names), preserve `connections.xml`, `queryTables`, and `webPublishing` metadata, and never auto-fetch remote targets or external data connections on open.

## External workbook references, DDE, and OLE links

Formula prefixes `[1]Sheet1!A1`, `'[1]Sheet Name'!A1`, and `[1]!MyName` use a 1-based index into `workbook/externalReferences/externalReference/@r:id`, resolving through `xl/_rels/workbook.xml.rels` to `/xl/externalLinks/externalLinkN.xml`.

Each `<externalLink>` wraps one subtype:

- **`externalBook`:** stores `sheetNames/sheetName/@val`, external `definedNames`, and `sheetDataSet/sheetData[@sheetId]/row/cell/v` (0-based `@sheetId` indexing `sheetNames`), providing cached external values for offline rendering. Its relationship in `xl/externalLinks/_rels/externalLinkN.xml.rels` uses `TargetMode="External"` with a relative path, UNC share, or remote URI.
- **`ddeLink`:** records `@ddeService`, `@ddeTopic`, and `ddeItems/ddeItem` cached `values`.
- **`oleLink`:** records `@r:id` (`TargetMode="External"`), `@progId`, `@update` (`always` or `onCall`), and `oleItems/oleItem`.

## Defined names (`definedNames`) and built-in `_xlnm.*`

In `workbook.xml`, `<definedNames>/<definedName>` entries without `@localSheetId` apply workbook-wide, while a 0-based `@localSheetId` binds the name to a single sheet in `workbook/sheets/sheet`. When a local and global entry share the same case-insensitive name, the local entry shadows the global one on that sheet.

Reserved built-in names use the `_xlnm.` prefix: `_xlnm.Print_Area`, `_xlnm.Print_Titles`, `_xlnm.Criteria`, `_xlnm.Database`, `_xlnm.Extract`, `_xlnm._FilterDatabase`, `_xlnm.Sheet_Title`, and `_xlnm.Consolidate_Area`. Optional `<definedName>` attributes include `@hidden` (omits the entry from Name Manager lists), `@function` (XLM function), `@vbProcedure` (VBA procedure target), `@publishToServer`, plus `@comment`, `@customMenu`, `@description`, `@help`, `@statusBar`, `@functionGroupId`, `@xlm`, and `@shortcutKey`.

## Data connections (`connections.xml`), query tables, and web publishing

`/xl/connections.xml` defines `<connections>/<connection>` records keyed by `@id` and typed by `@type`: `1` ODBC, `2` DAO, `3` File, `4` HTML, `5` OLEDB, `6` Text, `7` ADO, and `8` DSP. Lifecycle flags `@keepAlive` (default `false`), `@refreshOnLoad` (default `false`), `@saveData` (default `true`), and `@credentials` control retention and refresh policy.

Sub-elements specialize connection parameters:

- **`dbPr`:** `@connection` string, `@command` query, and `@commandType` (`1` cube, `2` SQL, `3` table, `4` default, `5` list).
- **`olapPr`:** `@local`, `@localConnection`, `@localRefresh`, `@sendLocale`, and `@rowDrillCount`.
- **`webPr`:** `@url`, `@post`, `@htmlTables`, `@parsePre`, `@consecutive`, `@firstRow`, `@xl97`, `@xl2000`, `@textDates`, `@htmlFormat`, and `<tables>`.
- **`textPr`:** `@fileType`, `@codePage`, `@firstRow`, `@sourceFile`, `@delimited`, `@decimal`, `@thousands`, delimiter booleans (`@tab`, `@space`, `@comma`, `@semicolon`, `@consecutive`), `@qualifier`, and `<textFields>`.

`/xl/queryTables/queryTableN.xml` (linked from its worksheet `.rels`) binds `@connectionId` to `connections.xml` and pairs with a matching workbook `definedName` tracking the target range, alongside formatting flags `@autoFormatId`, `@preserveFormatting`, `@adjustColumnWidth`, `@fillFormulas`, `@rowNumbers`, `@disableRefresh`, and `@growShrinkType`.

`workbook/webPublishing` configures HTML export defaults (`@css`, `@thicket`, `@longFileNames`, `@vml`, `@allowPng`, `@targetScreenSize`, `@dpi`, `@codePage`), while `webPublishItems/webPublishItem` records published regions (`@id`, `@divId`, `@sourceType`, `@sourceRef`, `@sourceObject`, `@destinationFile`, `@title`, `@autoRepublish`).

## Security isolation and link update policy

`workbook/workbookPr/@updateLinks` accepts `userSet` (default), `never`, or `always`. Regardless of `@updateLinks` or `connection/@refreshOnLoad`, static viewers must never auto-fetch remote URIs, UNC shares, external workbooks, live DDE channels, or OLE servers on open; they render cached cell `<v>` and `externalBook/sheetDataSet` results instead.

## Viewer checklist

- Map formula `[n]` prefixes 1-based to `workbook/externalReferences/externalReference/@r:id` and read cached `sheetDataSet` values offline.
- Never auto-fetch `TargetMode="External"` paths, UNC targets, DDE/OLE servers, or `refreshOnLoad` data connections on open.
- Resolve `definedName` case-insensitively with `@localSheetId` (0-based) shadowing workbook-global definitions.
- Handle built-in `_xlnm.*` names (`Print_Area`, `Print_Titles`, `_FilterDatabase`, `Criteria`, `Database`, `Extract`, `Sheet_Title`) and respect `@hidden`.
- Preserve `xl/connections.xml`, `xl/queryTables/queryTableN.xml`, `webPublishing`, and `workbookPr/@updateLinks` on round-trip.
