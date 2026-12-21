---
id: "sml/oi29500-pivot-cache"
title: "SpreadsheetML PivotCache: MS-OI29500 notes for Excel behaviour (Part 1 §18.10)"
format: "Office Open XML SpreadsheetML (pivotCacheDefinition and pivotCacheRecords parts)"
elements: ["pivotCacheDefinition","cacheSource","worksheetSource","rangeSet","cacheFields","cacheField","cacheHierarchies","cacheHierarchy","fieldsUsage","fieldUsage","sharedItems","b","d","e","m","n","s","fieldGroup","discretePr","rangePr","calculatedItem","calculatedMember","dimension","measureGroup","map","group","groupItems","groupLevel","groupMember","kpi","query","r","set","tpl","member","members","mp","mpMap","x"]
facts: ["sml.oi29500PivotCache.pivotCacheDefinitionRules","sml.oi29500PivotCache.cacheSourceAndWorksheetSource","sml.oi29500PivotCache.rangeSetValidation","sml.oi29500PivotCache.cacheFieldsAndRecordCounts","sml.oi29500PivotCache.cacheFieldNamesAndFormulas","sml.oi29500PivotCache.cacheFieldHierarchyAndMapping","sml.oi29500PivotCache.sharedItemsTypingAndRanges","sml.oi29500PivotCache.sharedItemCommonAttributes","sml.oi29500PivotCache.sharedItemValueAndFormatSemantics","sml.oi29500PivotCache.fieldGroupAndDiscretePr","sml.oi29500PivotCache.rangePrBoundsAndGrouping","sml.oi29500PivotCache.cacheHierarchiesAndFieldsUsage","sml.oi29500PivotCache.cacheHierarchyAttributes","sml.oi29500PivotCache.calculatedItemAndMember","sml.oi29500PivotCache.dimensionMeasureGroupAndMap","sml.oi29500PivotCache.olapGroupElements","sml.oi29500PivotCache.olapKpiAndQuery","sml.oi29500PivotCache.olapSetAndTuple","sml.oi29500PivotCache.olapMembersAndMemberProperties","sml.oi29500PivotCache.indexElementXSemantics"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML PivotCache

**What a viewer does with it:** interpret the PivotCache definition and record stream with Excel's version-gated string ceilings, OLAP-versus-worksheet constraints, swapped item formatting flags, and index lookup rules.

## Cache sources and definitions

`pivotCacheDefinition` enforces source-specific flags: `backgroundQuery` stays 0 outside external caches and tracks `connection/@background`, `optimizeMemory` is false unless the source is external or ODBC, `refreshedVersion` cannot trail `minRefreshableVersion`, `id` is mandatory when `saveData="1"` and `invalid="0"`, and `tupleCache="0"` bans a `tupleCache` child. Missing `missingItemsLimit` values trigger automatic item-count thresholds.

Under `cacheSource`, `connectionId` applies only to external caches and matches `connection/@id` rather than a positional index, while `worksheet` and `consolidation` types mandate matching child elements. On `worksheetSource`, `ref` and `name` are mutually exclusive, `id` links to an external workbook rather than a worksheet, `name` spans 1–255 characters, and `sheet` caps at 31 characters. Consolidation `rangeSet` entries gate `i1`–`i4` on `pages/@count`, forbid both `name` and `ref`, and enforce Excel's 31-character sheet-name syntax bans.

## Cache fields, records, and shared items

`cacheFields` requires at least one `cacheField` for non-OLAP caches and caps fields at 1024 (`createdVersion < 3`) or 16384 (`>= 3`). Each `r` record carries one child per `databaseField="true"` field. On `cacheField`, names are unique without case sensitivity and cap at 255 or 32767 characters; `caption` is banned below `createdVersion` 3; `formula` uses Pivot formula syntax and is forbidden for OLAP; the first field and all OLAP fields require `databaseField="true"`. OLAP `level` uses `0x7fff` to denote all levels when `memberPropertyField="0"`.

`sharedItems` caps choice entries (`m`, `n`, `b`, `e`, `s`, `d`) at 32500 (`createdVersion < 3`) or 1048576, treats `longText="false"` as up to 255 characters inclusive, classifies booleans and errors under `containsString` and mixed-type flags, rejects `NaN`/`INF`/`-INF`, and pairs `minValue`/`maxValue` separately from `minDate`/`maxDate`. Across `b`, `d`, `e`, `m`, `n`, `s`, `u` and `f` default to false, `c` and `cp` belong strictly to OLAP `sharedItems`, `e/@v` accepts only Excel's eight error strings, and three formatting flags differ from the standard (`m/@i` means italic, `m/@st` means strikethrough, `n/@b` means bold).

## Grouping and calculated fields

`fieldGroup` accepts either `rangePr` or `discretePr` (never both) alongside a populated `groupItems` list. `discretePr` maps every entry of the base field's `sharedItems` positionally to `groupItems`. `rangePr` computes omitted numeric or date endpoints from `sharedItems`, forbids mixing date bounds with numeric bounds, requires coarser `groupBy` on parent groups, and separates date/numeric ranges (`groupBy != "range"`) from mixed or numeric-only `range` buckets.

`calculatedItem/@field` indexes `cacheFields` rather than `pivotFields`, while `calculatedMember` also represents named sets and permits adding calculated items, requiring `memberName` and `hierarchy` when `set="0"` and forbidding `memberName`, `hierarchy`, and `parent` when `set="1"`.

## OLAP hierarchies, KPIs, sets, and member properties

`cacheHierarchies` must be non-empty; `cacheHierarchy` requires `caption`, keeps `measure` and `set` mutually exclusive, bounds `iconSet` to `0..11`, and aligns `dimensionUniqueName` and `measure` with `dimensions`. When `measure="1"`, `fieldsUsage` holds one `fieldUsage` whose position matches `cacheField/@level`. `map` requires zero-based `dimension` and `measureGroup` indices. `groupItems` does not apply to OLAP tables, and `kpi/@time` marks a file as corrupt.

In `tupleCache`, `set/@count` defaults to `4294967295` (unknown) and counts result-set tuples; `tpl` forbids setting both `fld` and `hier`, using `4294967294` (all member) and `4294967295` (default member) as `hier` item sentinels. `member` lists included or excluded items, `mp` switches attribute layout at `createdVersion` 3, `mpMap/@v` indexes `cacheFields`, and `x/@v` resolves against `mpMap` shared items, `reference/@field`, or `@url` tables depending on its parent.

## Viewer checklist

- Validate `cacheSource`, `worksheetSource`, and `rangeSet` constraints before opening external or consolidated caches.
- Map `m/@i`, `m/@st`, and `n/@b` to italic, strikethrough, and bold, and enforce `sharedItems` flag dependencies per attribute.
- Keep `fieldGroup` single-mode (`rangePr` or `discretePr`), and resolve `calculatedItem/@field` against `cacheFields`.
- Reject `kpi/@time`, treat `4294967294`/`4294967295` as OLAP sentinels, and resolve `x/@v` by parent element context.
