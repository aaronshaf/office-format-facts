---
id: "dml/chart-2014-2017-extensions"
title: "Chart 2014–2017 extensions: filtered categories, unique IDs, pivot controls, and #N/A display (MS-ODRAWXML §2.22, §2.23, §2.33, §2.44)"
format: "ooxml"
elements: ["categoryFilterExceptions","categoryFilterException","uniqueId","uniqueID","datapointuniqueidmap","ptentry","ptidx","pivotOptions16","showExpandCollapseFieldButtons","pivotSource","dropZonesVisible","multiLvlStrLit","multiLvlStrCache","numCache","strCache","formatcode2","dataDisplayOptions16","dispNaAsBlank","bubble3D","invertIfNegative","explosion","marker","dLbl","spPr","val"]
facts: ["dml.chart16Ext.namespaces","dml.chart16Ext.categoryFilterExceptionsContainer","dml.chart16Ext.categoryFilterExceptionContent","dml.chart16Ext.categoryFilterReusedTypes","dml.chart16Ext.categoryFilterBehavior","dml.chart16Ext.dataPointUniqueIdMap","dml.chart16Ext.chartUniqueId","dml.chart16Ext.booleanFalseType","dml.chart16Ext.booleanFalseNameReuse","dml.chart16Ext.pivotOptions16","dml.chart16Ext.filteredLiteralCaches","dml.chart16Ext.multiLvlStrLit","dml.chart16Ext.formatcode2","dml.chart16Ext.dataDisplayOptions16","dml.chart16Ext.dispNaAsBlank","dml.chart16Ext.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Chart 2014–2017 extensions

**What a viewer does with it:** read the four chart extension namespaces from chart `extLst` payloads; keep exception formatting for filtered categories and restore it when they return; map data points to stable IDs; show PivotChart expand and collapse buttons only when they apply; prefer locale-aware number formats; and map `#N/A` to blank only when the flag says so.

## Namespaces

`dml.chart16Ext.namespaces` lists four chart extension namespaces. Each sits under the schemas.microsoft.com host.

| Prefix | Path under schemas.microsoft.com | Purpose |
|---|---|---|
| c16 | office/drawing/2014/chart | 2014 chart extensions |
| c16ac | office/drawing/2014/chart/ac | 2014 cached-data companion |
| c16r2 | office/drawing/2015/06/chart | 2015 number-format extension |
| c16r3 | office/drawing/2017/03/chart | 2017 display options |

Register all four. Otherwise their children are skipped as unknown content. Dispatch by namespace, not by local name.

## c16: filtered category exceptions

`dml.chart16Ext.categoryFilterExceptionsContainer`: `categoryFilterExceptions` (CT_CategoryFilterExceptions) holds one or more `categoryFilterException` entries. Each entry describes one exception data point. Read the block as the per-series list of points that keep custom formatting even when their category is filtered out.

`dml.chart16Ext.categoryFilterExceptionContent`: each `categoryFilterException` holds these children in order.

1. `uniqueId` (required, CT_ChartUniqueID)
2. `spPr` (optional)
3. `explosion` (optional)
4. `invertIfNegative` (optional)
5. `bubble3D` (optional)
6. `marker` (optional)
7. `dLbl` (optional)

Match the exception to its data point through `uniqueId` first. Apply only the overrides that are present. Any absent override falls back to the series default.

`dml.chart16Ext.categoryFilterReusedTypes`: the c16 children reuse core chart types. `bubble3D` and `invertIfNegative` use CT_Boolean. `explosion` uses CT_UnsignedInt. `marker` uses CT_Marker. `dLbl` uses CT_DLbl. `spPr` uses the DrawingML CT_ShapeProperties type. Parse them with the same readers you use for the core chart elements.

`dml.chart16Ext.categoryFilterBehavior`: a filtered-out point is hidden from the plot, but its stored exception keeps the formatting it should use if the point returns. Points are matched by `uniqueId` GUID, not by index. Keep exception records when a filter removes their category. Re-apply them on unfiltering. Matching by `uniqueId` keeps reordered categories aligned.

## c16: data point unique IDs

`dml.chart16Ext.dataPointUniqueIdMap`: `datapointuniqueidmap` is stored as an extension of one series and holds zero or more `ptentry` children. Each `ptentry` has a required `ptidx` (an unsigned integer data point index) and a required `uniqueID` (CT_ChartUniqueID). Build a dictionary from `ptidx` to `uniqueID` for each series. This lets you find filtered points that carry special labels, markers, or pie explosion.

`dml.chart16Ext.chartUniqueId`: CT_ChartUniqueID is an empty element with a required `val` attribute. The value is a string GUID naming one point in its series. Treat `val` as an opaque key. Compare it for equality. Do not reformat or change its case before matching.

## c16: pivot controls and boolean flags

`dml.chart16Ext.booleanFalseType`: CT_BooleanFalse has an optional `val` attribute of type xsd:boolean. The accepted lexical forms are 0, 1, true, and false. When `val` is absent, the value is false. The element's presence alone does not turn the option on. Two elements use this type: `showExpandCollapseFieldButtons` in the 2014 namespace, and `dispNaAsBlank` in the 2017 namespace.

`dml.chart16Ext.booleanFalseNameReuse`: the 2014 and 2017 namespaces each declare a CT_BooleanFalse type. The two types have the same content but are distinct types. Key type lookups on namespace plus local name. Otherwise a 2014 pivot control and a 2017 display flag could be confused.

`dml.chart16Ext.pivotOptions16`: `pivotOptions16` (CT_PivotOptions16) can hold `showExpandCollapseFieldButtons`. That child is allowed only when the chart space also has a `pivotSource` child. The Expand Entire Field and Collapse Entire Field buttons appear only when the `dropZonesVisible` flag in pivot options is true. On a plain chart with no pivot source, ignore the flag.

## c16ac: cached literal data

`dml.chart16Ext.filteredLiteralCaches`: a literal-data flag (CT_LiteralDataChart) has a required boolean `val`. It marks charts saved by an application that cannot keep formula references, so the data is stored as literal values. For such charts, three cache types hold the filtered points.

- CT_MultiLvlStrFilteredLiteralCache holds one `multiLvlStrCache` for hierarchical category labels.
- CT_NumFilteredLiteralCache holds one `numCache` for a cached value.
- CT_StrFilteredLiteralCache holds one `strCache` for a cached string.

Read these caches to restore hidden points when the references they would come from do not exist.

`dml.chart16Ext.multiLvlStrLit`: `c16ac:multiLvlStrLit` uses the core hierarchical string type (CT_MultiLvlStrData). It holds cached category labels for filtered points. Decode it with the core multi-level string reader. It adds only the filtered-point cache, not new label rules.

## c16r2: number format

`dml.chart16Ext.formatcode2`: `formatcode2` is an optional ST_Xstring. It may appear as an element or as an attribute, in the 2015/06 chart namespace. Its value is a custom number format code that also carries language and culture information. When it is present, use it in place of the plain number format string for axis and label formatting. This keeps locale-specific formatting intact.

## c16r3: data display options

`dml.chart16Ext.dataDisplayOptions16`: `dataDisplayOptions16` (CT_DataDisplayOptions16) is the per-chart switch block for how data cells are displayed. It can hold `dispNaAsBlank`. If the element is absent, no special display options apply.

`dml.chart16Ext.dispNaAsBlank`: when `dispNaAsBlank` is true, cells that contain `#N/A` plot as empty cells. When it is false or absent, `#N/A` cells keep their own plotting behavior. The default is false. Apply the blank-cell gap rule to `#N/A` points only when the flag is true.

## Viewer checklist

`dml.chart16Ext.viewerChecklist` (inferred from the facts above):

1. Register `c16`, `c16ac`, `c16r2`, and `c16r3` under schemas.microsoft.com. Dispatch by namespace, not by local name.
2. For each series, build a `ptidx` to `uniqueID` map from `datapointuniqueidmap`. Build a `uniqueId`-keyed exception list from `categoryFilterExceptions`.
3. When a category is filtered out, keep its exception record. When it reappears, restore its `spPr`, `explosion`, `invertIfNegative`, `bubble3D`, `marker`, and `dLbl` overrides.
4. For literal-data charts with filtered categories, read `multiLvlStrLit` and the filtered caches before falling back to references.
5. Show the pivot expand and collapse buttons only when `pivotOptions16` applies and `dropZonesVisible` is true.
6. Prefer `c16r2:formatcode2` for number formatting. Map `#N/A` to blank only when `dispNaAsBlank` is true.
