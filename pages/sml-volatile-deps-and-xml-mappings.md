---
id: "sml/volatile-deps-and-xml-mappings"
title: "SpreadsheetML volatile dependencies (RTD/CUBE cache) and custom XML mappings (ECMA-376 §18.15–§18.16)"
format: "xlsx"
elements: ["volTypes","volType","main","tp","tr","stp","v","MapInfo","Schema","Map","DataBinding","SelectionNamespaces","SchemaRef","RootElement","xmlMaps.xml","volatileDependencies.xml"]
facts: ["sml.volxml.volatileDepsPart","sml.volxml.volTypesTree","sml.volxml.stVolDepType","sml.volxml.mainFirstKey","sml.volxml.stVolValueType","sml.volxml.stpSubtopics","sml.volxml.trCellTracking","sml.volxml.offlineCacheRole","sml.volxml.xmlMapsPart","sml.volxml.mapInfoModel","sml.volxml.schemaAttachment","sml.volxml.mapIdentityAndRefresh","sml.volxml.dataBinding","sml.volxml.dataBindingLoadModes","sml.volxml.selectionNamespaces","sml.volxml.worksheetMapLinkage","sml.volxml.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML volatile dependencies and custom XML mappings

**What a viewer does with it:** read `volatileDependencies.xml` to recover last-known RTD and CUBE values when external servers are offline; read `xmlMaps.xml` to bind embedded schemas to worksheet tables and single cells through `mapId` and XPath metadata.

## Volatile dependencies part (`volatileDependencies.xml`)

`sml.volxml.volatileDepsPart`: the workbook carries exactly one implicit relationship to `volatileDependencies.xml`. Root element is `volTypes`; the part has no outgoing ECMA-376 relationships.

`sml.volxml.volTypesTree`: structure is `volTypes` → `volType[@type]` → `main[@first]` → `tp` with required `v`, optional `stp` strings, and one or more `tr` cell references.

`sml.volxml.stVolDepType`: `volType/@type` is `realTimeData` or `olapFunctions`.

`sml.volxml.mainFirstKey`: under RTD, `main/@first` is the server ProgId; under OLAP, it names the workbook connection used by cube functions.

`sml.volxml.stVolValueType`: `tp/@t` is `b`, `n`, `e`, or `s` (default `n`) and governs how `tp/v` text is decoded.

`sml.volxml.stpSubtopics`: each `stp` carries another topic argument after `main/@first`. For cubes, `stp` value `"1"` marks a refreshed topic and may suppress use of `tp/@t`.

`sml.volxml.trCellTracking`: `tr/@r` is the cell address and `tr/@s` is the sheet index for every dependent cell listed under a topic.

`sml.volxml.offlineCacheRole`: the part stores cached values, parameters, and server or connection names so recalculation can continue without live RTD or OLAP connectivity.

## Custom XML mappings part (`xmlMaps.xml`)

`sml.volxml.xmlMapsPart`: at most one `xmlMaps.xml` per workbook via an implicit `xmlMaps` relationship; root element `MapInfo`.

`sml.volxml.mapInfoModel`: `MapInfo` requires `SelectionNamespaces` plus one or more `Schema` and `Map` children.

`sml.volxml.schemaAttachment`: each `Schema` wraps arbitrary schema markup with required `ID` and optional `Namespace`, `SchemaRef`, and `SchemaLanguage`.

`sml.volxml.mapIdentityAndRefresh`: `Map` carries `ID`, `Name`, `RootElement`, `SchemaID`, six boolean refresh flags (`Append`, `AutoFit`, `PreserveFormat`, `PreserveSortAFLayout`, `ShowImportExportValidationErrors`), and optional `DataBinding`.

`sml.volxml.dataBinding`: `DataBinding` requires `DataBindingLoadMode` and may reference `ConnectionID` when `FileBinding` is true.

`sml.volxml.dataBindingLoadModes`: load mode `0` None, `1` Normal, `2` Delay Load, `3` Asynchronous, `4` Object Model.

`sml.volxml.selectionNamespaces`: `SelectionNamespaces` on `MapInfo` supplies prefix declarations for runtime XPath evaluation.

`sml.volxml.worksheetMapLinkage`: XML tables expose `xmlColumnPr/@mapId` and `xpath`; single-cell maps use `xmlPr` the same way.

## Viewer checklist

`sml.volxml.viewerChecklist` (inferred):

1. Follow the workbook link to `volatileDependencies.xml` before evaluating RTD or CUBE formulas offline.
2. Decode `tp/v` with `ST_VolValueType` and apply values only to cells listed in matching `tr` entries.
3. Load `xmlMaps.xml`, index `Schema/@ID` and `Map/@ID`, and register `SelectionNamespaces`.
4. Honor map refresh booleans and `DataBindingLoadMode` on import/export simulation.
5. Join worksheet `mapId` metadata to the corresponding `Map` and `Schema` records.