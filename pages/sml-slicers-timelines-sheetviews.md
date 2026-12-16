---
id: "sml/slicers-timelines-sheetviews"
title: "Slicers, Timelines, named sheet views, form controls, and Pivot what-if (MS-XLSX §2.1.1–§2.1.9, §2.1.19, §2.3.1–§2.3.5, §2.3.8)"
format: "ooxml"
facts: ["sml.xlsxExt.controlPropertiesPart","sml.xlsxExt.formControlEnumerations","sml.xlsxExt.customDataParts","sml.xlsxExt.slicerCachePart","sml.xlsxExt.slicersPartAndView","sml.xlsxExt.slicerSourceBindings","sml.xlsxExt.slicerItemsCrossFilter","sml.xlsxExt.slicerStyleTypes","sml.xlsxExt.dataModelAnnotations","sml.xlsxExt.timelineCacheAndViews","sml.xlsxExt.timelineStateStylesCube","sml.xlsxExt.surveyPart","sml.xlsxExt.namedSheetViews","sml.xlsxExt.pivotWhatIf","sml.xlsxExt.nonWorksheetPivotValues","sml.xlsxExt.refSqrefIconTypes","sml.xlsxExt.modelTimeAndCalcMem","sml.xlsxExt.slicerTimelineNamespaces"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Slicers, Timelines, named sheet views, form controls, and Pivot what-if

**What a viewer does with it:** bind slicer and Timeline widgets to their caches, restore named AutoFilter views, honor form-control parts and custom-data blobs, overlay OLAP what-if edits, and read chart-only Pivot value grids.

The modern Excel extensions set already names the slicer and Timeline part paths. This page records the cache/view split, source bindings, enumerations, and the neighbouring Control Properties, custom data, survey, named-view, and Pivot what-if machinery.

## Form controls and custom data

`sml.xlsxExt.controlPropertiesPart`: a SpreadsheetML control may point at `formControlPr` (`application/vnd.ms-excel.controlproperties+xml`) with rel `officeDocument/2006/relationships/ctrlProp`. That rel cannot coexist with an embedded control persistence part on the same control.

`sml.xlsxExt.formControlEnumerations` is the token set: `objectType` (`Button`, `CheckBox`, `Drop`, `GBox`, `Label`, `List`, `Radio`, `Scroll`, `Spin`, `EditBox`, `Dialog`); `checked` (`Unchecked`/`Checked`/`Mixed`); drop styles `combo`/`comboedit`/`simple`; list selection `single`/`multi`/`extended`; `editVal` (`text` default, `integer`, `number`, `reference`, `formula`); horizontal `left`–`distributed`; vertical `top`–`distributed`.

`sml.xlsxExt.customDataParts`: workbook-level `datastoreItem` (unique `@id`, length &lt; 65536) plus an opaque `application/binary` sibling. At most one blob per properties part. Do not parse the bytes.

## Slicers

Cache (`sml.xlsxExt.slicerCachePart`) is workbook-scoped, one part per `CT_SlicerCache`, root `slicerCacheDefinition`, no outbound MS-XLSX rels. Views (`sml.xlsxExt.slicersPartAndView`) are worksheet-scoped; root `slicers`. `CT_Slicer/@cache` matches `CT_SlicerCacheDefinition/@name`. A drawing shape with the same `@name` places the widget. On OLAP, `@level` picks the hierarchy level.

`sml.xlsxExt.slicerSourceBindings`:

| Kind | Marker | Source name | PivotCache flag |
|------|--------|-------------|-----------------|
| OLAP | `CT_OlapSlicerCache` | hierarchy MDX unique name | `slicerData` true |
| Tabular | `CT_TabularSlicerCache` | cache field | `slicerData` false |
| Table | `CT_TableSlicerCache` in `extLst` | table column (`@tableId` + `@column`) | n/a |

The cache `pivotTables` list names the views (and Non-Worksheet Pivot charts) that consume the filter. At most one OLAP cache per hierarchy on a view. A cache that filters a chart-only Pivot must be OLAP.

`sml.xlsxExt.slicerItemsCrossFilter`: tabular rows use `@x` into the cache field (unique). OLAP rows sit in `CT_OlapSlicerCacheRange` windows (`@startItem` 0-based); selection is `CT_OlapSlicerCacheSelections`. `@nd` marks empty-after-filter. Sort: OLAP `natural`/`ascending`/`descending`; tabular `ascending`/`descending`. Cross-filter: `none`, `showItemsWithDataAtTop`, `showItemsWithNoData`.

`sml.xlsxExt.slicerStyleTypes` is the eight selected × has-data × hover slots.

## Data model, Timelines, survey

`sml.xlsxExt.dataModelAnnotations`: media type `application/vnd.openxmlformats-officedocument.model+data`. Command Annotations on a measure: `Type` `Implicit` or `Explicit`. Implicit needs `Name`, `Table`, `Column`, `Application`, and `Aggregation` of the form `AGGREGATION(TABLENAME.COLUMNNAME)` using `SUM`/`MAX`/`COUNTA`/`AVERAGE`/`STDEV.S`/`STDEV.P`/`VAR.S`/`DISTINCTCOUNT`. `ShortColumnId` is the push-to-model column token.

`sml.xlsxExt.timelineCacheAndViews` mirrors slicers: workbook cache (`timelineCacheDefinition`) plus sheet views (`timelines`). `@cache` matches cache `@name`. OLAP `sourceName` is a key attribute; native `sourceName` is a column. `CT_TimelineState/@pivotCacheId` plus `timelineData` true ties the cache to its PivotCache. Chart-only consumers require OLAP.

`sml.xlsxExt.timelineStateStylesCube`: `selection` is the active window; `bounds` is the scroller span. The cache name is a defined name whose formula is `#N/A`; OLAP cube functions may pass that name. Style slots: `selectionLabel`, `timeLevel`, `periodLabel1`, `periodLabel2`, `selectedTimeBlock`, `unselectedTimeBlock`, `selectedTimeBlockSpace`.

`sml.xlsxExt.surveyPart`: `survey` on a Table. Question types `checkBox`/`choice`/`date`/`time`/`multipleLinesOfText`/`number`/`singleLineOfText`. Formats cover date, time, number, and currency. Position tokens match CSS 2.1 (`absolute`/`fixed`/`relative`/`static`/`inherit`).

## Named sheet views

`sml.xlsxExt.namedSheetViews` stores AutoFilter sort/filter only. After load, bind each `CT_NsvFilter` in order: `@filterId` vs AutoFilter `uid`; else `@tableId` vs `CT_Table/@id`; else `@tableId == 0` and a sheet-owned AutoFilter. Columns bind by tableColumn `uid` or by `@colId` inside AutoFilter `@ref`. Drop anything that does not bind.

## Pivot what-if and chart-only Pivots

`sml.xlsxExt.pivotWhatIf` is OLAP-only and requires `enableEdit` true. `CT_PivotEdit` stores a user value or formula, a `PivotArea`, and cube `CT_TupleItems`. `CT_PivotChange` rows, in order, carry an allocation method (`equalAllocation`/`equalIncrement`/`weightedAllocation`/`weightedIncrement`) sent to the provider on refresh. Value kinds: `number`, `dateTime`, `string`, `boolean`, `error`.

`sml.xlsxExt.nonWorksheetPivotValues`: a Non-Worksheet Pivot is referenced from the workbook and feeds a chart. Its grid is `pivotTableData`. Sheet Pivots reuse the cell table under `location`. `ST_SXVCellType`: `b`/`n`/`e`/`str`/`d`/`bl`. Typed-error `e` accepts `#N/A`, `#GETTING_DATA`, `#NUM!`, `#DIV/0!`, and `#VALUE!`. `bl` must have empty `v`. Strings cap at 65535 characters.

## Shared simple types and namespaces

`sml.xlsxExt.refSqrefIconTypes`: `ST_Ref` adds `ref-constant` beside A1 ranges. `ST_Sqref` is a list; a `#REF!` member must stand alone; count &lt; 2,147,483,647. `ST_IconSetType` adds `3Stars`/`3Triangles`/`5Boxes`/`NoIcons` on top of the classic sets.

`sml.xlsxExt.modelTimeAndCalcMem`: model time buckets `years`…`seconds` (with `monthsindex`/`daysindex`). Calculated-member formats `default`/`number`/`percent`. `ST_Xrevid` on `revisionPtr` is runtime-only; skip it and do not write it back.

`sml.xlsxExt.slicerTimelineNamespaces`: `office/spreadsheetml/2009/9/main` (controls, custom data, slicers), `office/drawing/2010/slicer` (drawing shape), `office/spreadsheetml/2010/11/main` (Timelines, survey), `office/spreadsheetml/2019/namedsheetviews`.

## Gaps

- Sparkline and data-bar simple types in the same chapter are covered by the modern Excel extensions set and are not repeated.
- Cube-function parameter rules beyond the Timeline defined-name hook are not expanded.
- Built-in Timeline/slicer style names (as opposed to the element slots) are not listed.
