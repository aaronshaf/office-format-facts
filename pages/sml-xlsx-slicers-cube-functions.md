---
id: "sml/xlsx-slicers-cube-functions"
title: "SpreadsheetML slicers and cube functions (MS-XLSX §2.3.2.3)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["CT_SlicerCacheDefinition", "name", "CT_DefinedName", "CT_Slicer", "cache", "level", "sourceName", "CT_TimelineCacheDefinition"]
facts: ["sml.xlsxSlicerCube.chapterRole","sml.xlsxSlicerCube.cacheDefinedName","sml.xlsxSlicerCube.nameUniqueness","sml.xlsxSlicerCube.definedNameValue","sml.xlsxSlicerCube.errorConstantGrammar","sml.xlsxSlicerCube.olapGate","sml.xlsxSlicerCube.cubeParamPurpose","sml.xlsxSlicerCube.cubeNotFromView","sml.xlsxSlicerCube.viewToCacheBinding","sml.xlsxSlicerCube.consumerSet","sml.xlsxSlicerCube.olapLevelViews","sml.xlsxSlicerCube.sourceNameOlap","sml.xlsxSlicerCube.nonOlapNoCubeRead","sml.xlsxSlicerCube.sharedSelection","sml.xlsxSlicerCube.reevaluateOnChange","sml.xlsxSlicerCube.cachedErrorNoSelection","sml.xlsxSlicerCube.timelineParallel","sml.xlsxSlicerCube.resolveBeforeEval","sml.xlsxSlicerCube.cubeFunctionGlossary"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML slicers and cube functions

**What a viewer does with it:** resolve each slicer cache by its name, check that the matching defined-name entry is the `#N/A` placeholder, and, for OLAP caches only, let cube formulas read that cache's live selection through the name.

## Name binding

A slicer cache's defined name is the `name` attribute of its `CT_SlicerCacheDefinition`. Names are unique within the defined-name scope and compare without regard to case. A slicer view joins its cache through its `cache` attribute, which must equal that same name. Several views can point at one cache, and for a multi-level OLAP hierarchy each level gets its own view while the cache, and so the name, stays single.

## The `#N/A` placeholder

The defined-name entry for a slicer cache holds the `#N/A` error literal, which is one of the fixed error constants in the formula grammar. Treat that entry as a marker, not a range. Any other content on a slicer-cache name is a conformance problem to report. Because the stored value is fixed to an error, it carries no selection data: the selection must come from the cache object the name points to.

## Cube-function consumption

Cube functions may take a slicer cache's name as an argument, and the name then refers to the cache's selection state. The rule applies only when the cache's source data is OLAP. For OLAP caches, `sourceName` carries the MDX unique name of the hierarchy, while the defined name keys the cache itself. Tabular and table-sourced caches also carry a name, but the clause does not give them cube-function reads.

## Relation to timelines

Timeline caches use the same name-to-`#N/A` pattern, taken from `CT_TimelineCacheDefinition`. Share one resolution routine, but keep the element that supplies the name separate. Timeline selection fields are covered in `sml.xlsxExt.timelineStateStylesCube` in the slicers and timelines set; this page does not repeat them.

## Viewer checklist

- Build the name map from `CT_SlicerCacheDefinition/@name` before evaluating cube formulas.
- Reject names that collide case-insensitively.
- Confirm each defined-name entry for a slicer cache holds `#N/A`.
- Allow cube reads only for OLAP-sourced caches; flag the rest as unsupported.
- Route selection changes to every bound consumer, including cube formulas, and recalculate their dependents.
- Read selection from the cache, never from the cached `#N/A` on the name.
