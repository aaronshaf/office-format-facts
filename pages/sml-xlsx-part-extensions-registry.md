---
id: "sml/xlsx-part-extensions-registry"
title: "SpreadsheetML extension registry by part and modern MS-XLSX elements (MS-XLSX §2.2.4.1–§2.2.4.12, §2.4.101–§2.4.116, §2.6.247–§2.6.267)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["extLst","ext","connection","oneCellAnchor","twoCellAnchor","grpSp","absoluteAnchor","slicer","oleItems","oleItem","futureMetadata","metadataType","pivotTableDefinition","pivotField","dataField","filter","pivotCacheDefinition","cacheField","cacheHierarchy","calculatedMember","sourceConnection","queryTable","slicerCacheDefinition","styleSheet","xf","dxf","table","workbook","workbookPr","dataModel","calcFeatures","externalLinkPr","externalCodeService","externalCodeServiceImageAsInput","version","worksheet","conditionalFormattings","dataValidations","sparklineGroups","slicerList","filterColumn","python","DXFComplement","aggregationInfo","featureSupportInfo","pivotAreaReferenceSubtotals","pivotFieldSubtotals","pivotFieldSubtotalLineItems","showDataTypeIcons","autoRefresh","pivotCacheDataSource","richInfo","dataSourceClean"]
facts: ["sml.xlsxExtReg.carriageRules","sml.xlsxExtReg.connections","sml.xlsxExtReg.drawingSlicerChoice","sml.xlsxExtReg.externalOleItems","sml.xlsxExtReg.metadataTypes","sml.xlsxExtReg.pivotTableExt","sml.xlsxExtReg.pivotCacheExt","sml.xlsxExtReg.queryAndSlicerCacheExt","sml.xlsxExtReg.stylesExt","sml.xlsxExtReg.tableExt","sml.xlsxExtReg.workbookCoreExt","sml.xlsxExtReg.workbookModernExt","sml.xlsxExtReg.worksheetExt","sml.xlsxExtReg.externalCodeServiceModel","sml.xlsxExtReg.pythonAndDxfComplementLinks","sml.xlsxExtReg.pivotCalculationExt","sml.xlsxExtReg.compatibilityVersionAndDataIcons","sml.xlsxExtReg.pivotRefreshAndDataSource","sml.xlsxExtReg.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML extension registry by part and modern MS-XLSX elements

**What a viewer does with it:** for each `ext` block, match the braced `uri` GUID within the part where it appears, then read the child by element name. Several GUIDs are reused across parts with different meanings, so the GUID alone never selects a reader.

This page is the registry: which GUID wraps which child in each SpreadsheetML part, plus the modern element and complex-type definitions from the 2023–2026 additions. It complements the modern extensions page, which describes slicers, timelines, and the x14 features in prose.

## How extensions are carried

`sml.xlsxExtReg.carriageRules`: an extension is reached through an `extLst` child, through the `Ignorable` attribute, or through an `AlternateContent` choice, so implementations that do not know it can skip it. Where a choice exists, its fallback carries the older form. Keep every ext child whose GUID you do not recognize.

## Connections, drawings, and external references

`sml.xlsxExtReg.connections`: under a connection's `extLst` two GUIDs (`D79990A0-…` and `DE250136-…`) both wrap a `connection` child.

`sml.xlsxExtReg.drawingSlicerChoice`: four anchor kinds (`oneCellAnchor`, `twoCellAnchor`, `grpSp`, `absoluteAnchor`) gain an `AlternateContent` whose choice is a slicer element from the 2010 drawing slicer namespace. The fallback is a plain `sp` shape, so a non-slicer viewer still draws a frame.

`sml.xlsxExtReg.externalOleItems`: the `oleItems` list gets an `AlternateContent` with an `oleItem` choice from the version-9 main namespace, and a base `oleItem` fallback.

## Metadata

`sml.xlsxExtReg.metadataTypes`: a `futureMetadata` element carries an `extLst` with two GUIDs. `3E2802C4-…` maps to `XLRICHVALUE`, and `BDBB8CDC-…` maps to `XLDAPR`. Each `futureMetadata` is tied to its `metadataType` by name.

## Pivot tables and caches

`sml.xlsxExtReg.pivotTableExt` covers four nesting levels:

- Table level: `pivotTableDefinition`, `pivotTableData`, `pivotTableServerFormats`, `pivotTableUISettings`, and `pivotTableDefinition16`.
- Field level: `pivotField`.
- Data-field level: `dataField`.
- Filter level: `pivotFilter`, on a filter element.

`sml.xlsxExtReg.pivotCacheExt`: definition-level GUIDs map to `pivotCacheDefinition`, `timelinePivotCacheDefinition`, and `pivotCacheIdVersion`. Field and hierarchy GUIDs map to `cacheField`, `cachedUniqueNames`, and `cacheHierarchy` (two GUIDs share that name). Calculated-member GUIDs map to `calculatedMember` (two GUIDs), and the cache source uses `sourceConnection`.

## Query tables, slicer caches, styles, and tables

`sml.xlsxExtReg.queryAndSlicerCacheExt`: `queryTable` has one GUID. A slicer cache has three: `slicerCachePivotTables`, `tableSlicerCache`, and `slicerCacheHideItemsWithNoData`. Choose between pivot-bound and table-bound caches by child name.

`sml.xlsxExtReg.stylesExt`: the style sheet carries `slicerStyles`, `timelineStyles`, and two `dxfs` lists under separate GUIDs. A cell `xf` can carry `xfComplementExt`, and a `dxf` can carry `DXFComplementExt`. Both link the formatting record to the feature property bag.

`sml.xlsxExtReg.tableExt`: a table's `extLst` has one GUID that wraps a `table` child.

## Workbook extensions

`sml.xlsxExtReg.workbookCoreExt` lists the workbook-level GUIDs that predate the 2023 additions. They cover `pivotCaches` (two GUIDs), `slicerCaches`, `workbookPr` (two GUIDs), `pivotTableReferences`, `timelineCachePivotCaches`, `timelineCacheRefs`, `dataModel`, `calcFeatures`, and `externalLinkPr`. Several GUIDs share a child name, so resolve by child.

`sml.xlsxExtReg.workbookModernExt` lists the newer workbook GUIDs: `externalCodeService`, `version`, `externalCodeServiceImageAsInput`, and `ModelTimeGroupings`. A reader without those features can ignore them and keep the rest of the workbook.

## Worksheet extensions

`sml.xlsxExtReg.worksheetExt` lists the `extLst` children of the worksheet element: `conditionalFormattings`, `dataValidations`, `sparklineGroups`, `slicerList`, `protectedRanges`, `ignoredErrors`, `webExtensions`, `timelineRefs`, `id`, `richSortCondition`, and `filterColumn`. Each child is independent, so an unrecognized one can be skipped without affecting the others.

## Modern element definitions

`sml.xlsxExtReg.externalCodeServiceModel` defines the external code service. Its `timeout` is a number of seconds for a dependent formula, and `autoShow` sets the user-interface behavior. The image-input element bounds the image size sent to the service with `maxWidth` and `maxHeight`, in pixels. Store these values as read; a viewer does not run the service.

`sml.xlsxExtReg.pythonAndDxfComplementLinks`: the `python` element holds an environment definition and a list of scripts. The script encoding is in the rich data page, so it is not repeated here. A `DXFComplement` requires a feature property bag part in the package, and its index points into that bag's mapped array.

`sml.xlsxExtReg.pivotCalculationExt`: `aggregationInfo` names an aggregation type and a zero-based source field index. When present, it overrides the classic subtotal attribute on the data item. `featureSupportInfo` names a versioned pivot feature; a reader that knows the feature can drop the field. The subtotal children (`pivotAreaReferenceSubtotals`, `pivotFieldSubtotals`, `pivotFieldSubtotalLineItems`) describe the subtotal types in a field or area.

`sml.xlsxExtReg.compatibilityVersionAndDataIcons`: `version` has two attributes, `warnBelowVersion` and `setVersion`, and `setVersion` is never lower than `warnBelowVersion`. Warn when a viewer's version is below `warnBelowVersion`. `showDataTypeIcons` carries a boolean `visible`, set separately for the sheet view and for custom sheet views.

`sml.xlsxExtReg.pivotRefreshAndDataSource`:

- `autoRefresh` is a boolean for automatic refresh on source change.
- `pivotCacheDataSource` takes either a formula or a `ref` to a single cell holding a dynamic array, never both.
- `richInfo` carries the cache GUID (equal to the cache definition's `pivotCacheId`), the ignore flag, and a relationship to the rich pivot records part.
- `dataSourceClean` defaults to false. When present it must be true, which means the cache matched its source at save time.

## Viewer checklist

`sml.xlsxExtReg.viewerChecklist`:

- Match each ext child by its GUID inside the part where it appears.
- Keep Workbook, Worksheet, and Styles extension lists intact even when a child is not rendered.
- Use the child element name, not the GUID alone, when two GUIDs share a child.
- Preserve compatibility, external code service, and aggregation values on round trip.
- Treat `dataSourceClean` as trustworthy only when present and true.
- Leave rich-data and Python semantics to the rich data page, and require the feature property bag part wherever `DXFComplement` appears.
