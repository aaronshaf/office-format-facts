---
id: "sml/modern-excel-extensions"
title: "OOXML SpreadsheetML Modern Excel Extensions (MS-XLSX)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["metadataTypes","XLDAPR","xlrd:dynamicArrayProperties","c/@cm","c/@vm","c/f[@t='array']","c[@t='e']","_xlfn.","_xlws.","_xlpm.","threadedComment","personList","x14:sparklineGroups","x14:dataBar","x14:iconSet","sle:slicer","slicerCache","timeline","timelineCache","calcChain","rdrichvalue","extLst/ext"]
facts: ["sml.modern.dynamicArrayMetadata","sml.modern.dynamicArraySpillFormula","sml.modern.newErrorLiterals","sml.modern.xlfnPrefixes","sml.modern.threadedCommentsPart","sml.modern.threadedCommentsLegacyFallback","sml.modern.sparklineGroups","sml.modern.x14DataBars","sml.modern.x14IconSets","sml.modern.slicersAndCaches","sml.modern.timelines","sml.modern.calcChain","sml.modern.richDataTypes","sml.modern.sheetExtLstPreservation","sml.modern.viewerChecklist"]
tests: ["corpus/xlsx/dynamic-array-and-xlfn.xlsx", "corpus/ods/dynamic-array-and-xlfn.ods", "corpus/xlsx/alloy-bad-cell-metadata.xlsx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML SpreadsheetML Modern Excel Extensions (MS-XLSX)

**What a viewer does with it:** honor dynamic-array metadata and spill anchors, extra error tokens, `_xlfn.`/`_xlws.`/`_xlpm.` formula prefixes, threaded comments (hiding the legacy placeholder), `x14:` sparklines and conditional-format extras, slicer/timeline caches, rich-data `@vm` fallbacks, and worksheet `extLst` blocks—while treating `calcChain` as optional.

## Dynamic arrays, extra errors, and formula prefixes

`xl/metadata.xml` registers `metadataTypes` named `XLDAPR`. Matching `futureMetadata` stores `xlrd:dynamicArrayProperties` with `@fDynamic="1"`. The spill origin cell points at that record with `c/@cm`, a 1-based index into `cellMetadata/bk`.

The origin also carries `c/f[@t="array"][@ref]` (for example `@ref="A1:C5"`). That pair marks a dynamic-array spill. Other cells inside the rectangle keep cached `<v>` values and do not repeat `<f>`.

Typed error cells (`c[@t="e"]/v`) may hold the later tokens `#SPILL!`, `#CALC!`, `#FIELD!`, `#CONNECT!`, `#BLOCKED!`, and `#UNKNOWN!` in addition to the classic seven.

Worksheet formula text prefixes post-2007 names with `_xlfn.` (`_xlfn.XLOOKUP`, `_xlfn.FILTER`, `_xlfn.UNIQUE`, `_xlfn.SORT`, `_xlfn.LET`, `_xlfn.LAMBDA`). `_xlws.` wraps worksheet-scoped `FILTER`/`SORT`. `_xlpm.` prefixes `LAMBDA`/`LET` parameter names. Explicit `@` implicit intersection serializes as `_xlfn.SINGLE`.

## Threaded comments

Conversation threads live in `xl/threadedComments/threadedCommentN.xml`, with identities in `xl/persons/person.xml` `personList`. Each `threadedComment` has `@id`, `@ref`, `@personId`, `@dT`, optional `@parentId` for a reply, and `@done="1"` when resolved.

Excel also writes a compatibility placeholder into legacy `xl/commentsN.xml`. A modern viewer hides that duplicate note when a `threadedComment/@ref` already covers the cell.

## Sparklines, extended data bars, and icon sets

`x14:sparklineGroups` sits in the worksheet `extLst`. Each `x14:sparklineGroup` takes `@type` `line`/`column`/`stacked`, `@displayEmptyCellsAs` `gap`/`zero`/`span`, and flags `@markers`, `@high`, `@low`, `@first`, `@last`, `@negative`, `@displayXAxis`. Child sparklines bind `xm:f` (data range) and `xm:sqref` (target cell).

Extended data bars use `x14:conditionalFormattings/x14:conditionalFormatting/x14:cfRule/x14:dataBar`, adding `@gradient`, `@border`, `@negativeBarColorSameAsPositive`, `@axisPosition` (`automatic`, `middle`, `none`), plus `x14:negativeFillColor` and `x14:axisColor`.

`x14:iconSet` adds `3Triangles`, `3Stars`, and `5Boxes`. `@custom="1"` lets each threshold pick an `x14:cfIcon`; `NoCellIcon` leaves that threshold blank.

## Slicers, timelines, calc chain, rich data, and `extLst`

`xl/slicers/slicerN.xml` is linked from drawing `sle:slicer` shapes and backed by `xl/slicerCaches/slicerCacheN.xml`. Caches target PivotTables or Tables and store `tabular` or `olap` selected-item state.

Date filters use `xl/timelines/timelineN.xml` with `xl/timelineCaches/timelineCacheN.xml`. The cache keeps a date-hierarchy `level` (`years`, `quarters`, `months`, `days`) and `selectionStartDate`/`selectionEndDate`.

`xl/calcChain.xml` lists `calcChain/c` with `@r` (cell), `@i` (sheetId), and `@l` (new dependency level). That list is only a recalc hint; a read-only viewer shows cached `<v>` and ignores it.

Linked types, stocks/geography, and in-cell images live in `xl/richData/rdrichvalue.xml` and `rdrichvaluestructure.xml`, with `xl/metadata.xml` `XLRICHVALUE` bound through cell `@vm` (1-based). Unknown rich data still falls back to the cached `<v>`.

Worksheet `extLst/ext[@uri]` is where `x14:` conditional formats, sparklines, extra data validations, and slicer hooks sit. Strict ECMA-376 parsers skip unknown `@uri` blocks and still load the rest of the sheet.

## Viewer checklist

- Treat `XLDAPR` `c/@cm` plus `f[@t="array"]/@ref` as a spill origin and read sibling cached `v` without expecting extra `f`.
- Decode `#SPILL!`, `#CALC!`, `#FIELD!`, `#CONNECT!`, `#BLOCKED!`, `#UNKNOWN!` as typed `c[@t="e"]` tokens.
- Preserve `_xlfn.`, `_xlws.`, and `_xlpm.` prefixes (including `_xlfn.SINGLE`) when round-tripping formula text.
- Prefer `threadedComment` over a matching legacy `commentsN.xml` placeholder for the same `@ref`.
- Keep worksheet `extLst` `x14` sparklines, data bars, icon sets, and slicer/timeline parts even when not rendered.
- Display cached `c/v` and ignore `calcChain/@l` ordering; use `@vm` rich-data fallbacks when the type part is unknown.
