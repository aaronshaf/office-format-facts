---
id: "sml/shared-revisions-macros"
title: "SpreadsheetML shared revisions, VBA macro projects, and ActiveX controls"
format: "xlsx"
elements: ["headers","header","sheetIdMap","revisions","rcc","oc","nc","rrc","rm","raf","rcmt","rdn","rsnm","users","userInfo","vbaSuppData","controls","control","controlPr","workbookPr","sheetPr"]
facts: ["sml.revvba.revisionHeadersPart","sml.revvba.revisionLogPart","sml.revvba.revisionCellChange","sml.revvba.revisionStructuralRecords","sml.revvba.userNamesPart","sml.revvba.macroEnabledContentTypes","sml.revvba.vbaProjectBin","sml.revvba.vbaDataXml","sml.revvba.vbaProjectSignature","sml.revvba.activeXControls","sml.revvba.workbookAndSheetCodeNames","sml.revvba.securityMacroQuarantine","sml.revvba.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML shared revisions, VBA macro projects, and ActiveX controls

**What a viewer does with it:** inspect `xl/revisions/` headers, logs, and editor lists for shared-workbook history, distinguish macro-enabled OOXML content types from macro-free packages, read `codeName` metadata safely, and strictly quarantine `xl/vbaProject.bin`, `xl/vbaData.xml`, `xl/vbaProjectSignature.bin`, and `xl/activeX/*` without executing code.

## Shared-workbook revisions

Shared workbooks store revision metadata in three part families linked from `workbook.xml.rels`:

- **`xl/revisions/revisionHeaders.xml`:** `<headers>/<header>` records `@guid`, `@dateTime`, `@userName`, `@minRId`, `@maxRId`, `@shared`, `@diskRevisions`, and `@r:id`, plus a `<sheetIdMap>` translating revision `@sId` integers to sheet indices across sheet edits.
- **`xl/revisions/revisionLogN.xml`:** `<revisions>` holds ordered edit entries keyed by `@rId` within `[minRId, maxRId]`, with `@ua` (undo action) and `@ra` (redo action) flags.
- **`xl/revisions/userNames.xml`:** `<users @count @activeCount>` lists `<userInfo>` entries (`@guid`, `@name`, `@id`, `@dateTime`) for active and historical editors.

Revision log entries capture cell and structural edits:

| Element | Purpose | Key attributes / children |
| --- | --- | --- |
| `rcc` | Cell value, formula, or style change | `@rId`, `@sId`, `@xfDxf`, `@numFmtId`, `@old`, `<oc>` (old cell), `<nc>` (new cell), `<odxf>`/`<ndxf>` |
| `rrc` | Row or column insert/delete | `@action` (`insertRow`, `deleteRow`, `insertCol`, `deleteCol`), `@ref`, `@sId`, `@eol`, `@eoc` |
| `rm` | Range move | `@source`, `@destination`, `@sourceSheetId`, `@sheetId` |
| `raf` | Auto-format change | `@sheetId`, `@ref`, format flags |
| `rcmt` | Comment add/edit/delete | `@sheetId`, `@cellId`, `@guid`, `@action` (`add`, `delete`) |
| `rdn` | Defined name edit | `@name`, `@oldFormula`, `@formula`, `@localSheetId` |
| `rsnm` | Worksheet rename | `@sheetId`, `@oldName`, `@newName` |

## Macro-enabled packaging and VBA project parts

Macro-enabled OOXML extensions (`.xlsm`, `.docm`, `.pptm`, `.xltm`, `.dotm`, `.potm`, `.xlam`, `.ppsm`) declare `.macroEnabled.` main document content types in `[Content_Types].xml`, whereas macro-free packages (`.xlsx`, `.docx`, `.pptx`, `.xltx`, `.dotx`, `.potx`) must not attach VBA parts and strict validators reject embedded `vbaProject.bin` inside them.

- **`xl/vbaProject.bin`:** an OLE2 Compound File Binary (`MS-CFB`) container linked from `workbook.xml.rels`, holding `PROJECT` metadata, `VBA/_VBA_PROJECT`, `VBA/dir`, and per-module streams compressed using `MS-OVBA` LZNT1-like RLE containers (`0x01` signature byte and 4096-byte chunks).
- **`xl/vbaData.xml`:** linked from `vbaProject.bin` relationships; `<vbaSuppData>` stores `<docEvents>` and `<mcd>` macro command metadata.
- **`xl/vbaProjectSignature.bin`:** linked from `vbaProject.bin` relationships; stores a PKCS#7 Authenticode signature over canonicalized `vbaProject.bin` streams (`PROJECT`, `VBA/dir`, module source).

Workbook and worksheet code identities stay stable across tab renames via `workbook/workbookPr/@codeName` (default `ThisWorkbook`) and `worksheet/sheetPr/@codeName`.

## ActiveX controls and static viewer quarantine

ActiveX controls use `xl/activeX/activeX*.xml` (`<ax:ocx>` with `@ax:classid` and `@ax:persistence`) plus optional binary `xl/activeX/activeX*.bin` streams, bound in worksheet XML through `<controls>/<control @shapeId @r:id @name>` and `<controlPr>`.

Static viewers and headless renderers must quarantine or ignore `xl/vbaProject.bin`, `xl/vbaData.xml`, `xl/vbaProjectSignature.bin`, and `xl/activeX/*` without instantiating VBA engines or OCX COM objects. Render sheet values from cached `<v>` cells and render control placeholders from linked VML/Drawing fallback shapes.

## Viewer checklist

- Never execute or load `xl/vbaProject.bin` macros or `xl/activeX/*` OCX controls in a static viewer; quarantine binary macro parts.
- Check `[Content_Types].xml` `macroEnabled` vs macro-free main part types and reject unexpected VBA streams in `.xlsx`/`.docx`/`.pptx`.
- Read `workbookPr/@codeName` and `sheetPr/@codeName` as metadata only without coupling display tab names to VBA identifiers.
- Inspect `xl/revisions/revisionHeaders.xml`, `userNames.xml`, and `revisionLogN.xml` (`<rcc>`, `<rrc>`, `<rm>`, `<raf>`, `<rcmt>`, `<rdn>`, `<rsnm>`) for shared-workbook audit trails.
- Render cached worksheet values and VML/Drawing shape fallbacks when ActiveX controls are present.
