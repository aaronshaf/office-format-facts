---
id: "sml/xlsx-slicer-structure-examples"
title: "SpreadsheetML slicer structure example (MS-XLSX §3.1–§3.1.2)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["slicerCacheDefinition","pivotTables","pivotTable","tabular","items","i","slicers","slicer","name","sourceName","cache","caption","rowHeight"]
facts: ["sml.xlsxSlicerEx.chapterRole","sml.xlsxSlicerEx.pivotScenario","sml.xlsxSlicerEx.cacheVsSourceNames","sml.xlsxSlicerEx.pivotTableLink","sml.xlsxSlicerEx.tabularBranch","sml.xlsxSlicerEx.pivotCacheIdBinding","sml.xlsxSlicerEx.itemsCount","sml.xlsxSlicerEx.itemIndexMapping","sml.xlsxSlicerEx.itemSelectionFlag","sml.xlsxSlicerEx.exampleMemberOrder","sml.xlsxSlicerEx.exampleSelectionState","sml.xlsxSlicerEx.slicersRoot","sml.xlsxSlicerEx.viewNameAndCache","sml.xlsxSlicerEx.captionAttribute","sml.xlsxSlicerEx.rowHeightEmu","sml.xlsxSlicerEx.markupCompatibilityIgnorable","sml.xlsxSlicerEx.twoPartSplit","sml.xlsxSlicerEx.nativePivotOnly","sml.xlsxSlicerEx.xsdVsProductRules","sml.xlsxSlicerEx.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Slicer structure example (native PivotTable)

**What a viewer does with it:** load the slicer cache part for filter state and pivot bindings, load the worksheet slicers part for caption and row height, then drive the pivot manual filter from selected `i` rows.

Clause 3.1 demonstrates a **non-OLAP** slicer on a native PivotTable: row fields plus a data measure stay in place while the slicer narrows one row dimension. Normative packaging for the same features lives in clause 2; this page captures the worked wiring only.

## Cache part (filter state)

`sml.xlsxSlicerEx.cacheVsSourceNames`: **`name`** is the shared cache identifier views reference; **`sourceName`** names the pivot field (or table column) whose distinct values populate the list.

`sml.xlsxSlicerEx.pivotTableLink`: under **`pivotTables`**, each **`pivotTable`** carries **`tabId`** (sheet id) and **`name`** (target PivotTable instance). Resolve the sheet first, then the pivot by name.

`sml.xlsxSlicerEx.tabularBranch` and `sml.xlsxSlicerEx.pivotCacheIdBinding`: non-OLAP caches use **`data`/`tabular`** with **`pivotCacheId`** pointing at the workbook PivotCache that owns the **`sourceName`** field.

`sml.xlsxSlicerEx.itemsCount`: the **`items/@count`** is the number of UI rows, not necessarily every pivot field member.

`sml.xlsxSlicerEx.itemIndexMapping`: each **`i/@x`** indexes into the pivot cache field items; list order follows document order of **`i`**, not numeric sort on **`x`**.

`sml.xlsxSlicerEx.itemSelectionFlag`: **`i/@s`** marks selected members; absence means unchecked.

`sml.xlsxSlicerEx.exampleMemberOrder` and `sml.xlsxSlicerEx.exampleSelectionState`: the sample lists `x` as 1 then 0 while selection sits on index 0—UI order can invert cache index order.

## Slicers part (presentation)

`sml.xlsxSlicerEx.slicersRoot`: the part root is **`slicers`**, with one **`slicer`** child per on-sheet widget.

`sml.xlsxSlicerEx.viewNameAndCache`: **`slicer/@cache`** must equal **`slicerCacheDefinition/@name`**; **`slicer/@name`** is the view-local name.

`sml.xlsxSlicerEx.captionAttribute`: **`caption`** is the title above the buttons and may differ from **`sourceName`**.

`sml.xlsxSlicerEx.rowHeightEmu`: **`rowHeight`** is in EMU (228600 in the sample equals one quarter inch at 914400 EMU per inch).

## Integration notes

`sml.xlsxSlicerEx.twoPartSplit`: filters and pivot links live in the cache part; caption and sizing live in the slicers part linked from the worksheet.

`sml.xlsxSlicerEx.nativePivotOnly`: the walkthrough omits OLAP hierarchy markup—branch on **`tabular`** vs OLAP under **`data`**.

`sml.xlsxSlicerEx.markupCompatibilityIgnorable`: both sample parts use markup-compatibility **Ignorable** so extension-prefixed attributes can be skipped safely.

`sml.xlsxSlicerEx.xsdVsProductRules`: structure examples reflect product constraints that may be stricter than a permissive schema alone.

`sml.xlsxSlicerEx.viewerChecklist`: resolve pivot by **`tabId`** and name → map each **`i/@x`** → apply all **`i`** with **`s`** → join view **`cache`** to cache **`name`** → lay out rows with **`rowHeight`**.