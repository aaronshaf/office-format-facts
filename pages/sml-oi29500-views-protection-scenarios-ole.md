---
id: "sml/oi29500-views-protection-scenarios-ole"
title: "SpreadsheetML views, protection, scenarios, OLE, and related sheet metadata: MS-OI29500 notes (Part 1 §18.3.1)"
format: "Office Open XML SpreadsheetML (custom views, scenarios, protected ranges, OLE, dialog and chart sheets)"
elements: ["cellSmartTagPr","cellSmartTags","cellWatch","chartsheet","color","controlPr","customPr","customSheetView","customSheetViews","dataConsolidate","dialogsheet","formula1","formula2","inputCells","objectPr","oleObject","oleObjects","protectedRange","scenario","scenarios","securityDescriptor","sheetProtection","webPublishItem"]
facts: ["sml.oi29500ViewsProtectionScenariosOle.cellSmartTagPrStringCaps","sml.oi29500ViewsProtectionScenariosOle.cellSmartTagsSingleChild","sml.oi29500ViewsProtectionScenariosOle.cellWatchUniqueRef","sml.oi29500ViewsProtectionScenariosOle.chartsheetDrawingHFSkipped","sml.oi29500ViewsProtectionScenariosOle.colorAttributeBounds","sml.oi29500ViewsProtectionScenariosOle.controlPrActiveXIgnores","sml.oi29500ViewsProtectionScenariosOle.controlPrFormIgnores","sml.oi29500ViewsProtectionScenariosOle.customPrNameUniqueness","sml.oi29500ViewsProtectionScenariosOle.customSheetViewScaleAsZoom","sml.oi29500ViewsProtectionScenariosOle.customSheetViewWorksheetExtras","sml.oi29500ViewsProtectionScenariosOle.customSheetViewsChildCap","sml.oi29500ViewsProtectionScenariosOle.dataConsolidateLeftLabels","sml.oi29500ViewsProtectionScenariosOle.dialogsheetChildRules","sml.oi29500ViewsProtectionScenariosOle.dataValidationFormulaGrammar","sml.oi29500ViewsProtectionScenariosOle.inputCellsScenarioBehavior","sml.oi29500ViewsProtectionScenariosOle.objectPrDisabledIgnored","sml.oi29500ViewsProtectionScenariosOle.oleObjectShapeAndIds","sml.oi29500ViewsProtectionScenariosOle.oleObjectOfficeExtensions","sml.oi29500ViewsProtectionScenariosOle.oleObjectsCountCap","sml.oi29500ViewsProtectionScenariosOle.protectedRangeNameRules","sml.oi29500ViewsProtectionScenariosOle.protectedRangeSecurityDescriptor","sml.oi29500ViewsProtectionScenariosOle.scenarioLimits","sml.oi29500ViewsProtectionScenariosOle.scenariosCurrentShow","sml.oi29500ViewsProtectionScenariosOle.chartSheetProtectionContent","sml.oi29500ViewsProtectionScenariosOle.webPublishItemFields"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML views, protection, scenarios, and OLE

**What a viewer does with it:** honor Excel caps on smart tags, custom views, scenarios, and OLE objects; apply worksheet and chart-sheet protection quirks; and ignore unsupported security and control metadata.

## Smart tags, watches, and formatting color

cellSmartTagPr key and val strings are each limited to 255 characters. A cellSmartTags wrapper keeps at most one cellSmartTag child. Each cellWatch r address must be unique in the watch list.

The color element is not limited to data bars: Excel uses it anywhere the parent formatting model allows. indexed tops out at 255, tint stays between -1 and 1, and theme is a zero-based clrScheme index capped at 255.

## Custom views and consolidation

On worksheet and chart-sheet customSheetView, scale drives zoom rather than print scale. Worksheet custom views also cap colorId at 64 for gridlines only, treat scale 0 as automatic zoom, and require a non-null guid. customSheetViews lists may hold up to 2147483647 children.

dataConsolidate exposes a leftLabels flag in place of startLabels.

## Controls, dialog sheets, and validation formulas

ActiveX controlPr ignores several UI and macro flags and does not round-trip cf or recalcAlways. Form controlPr ignores linking and sizing attributes and drops autoPict, cf, id, linkedCell, listFillRange, and recalcAlways on save.

customPr names must be unique without regard to case.

dialogsheet never persists drawing, requires legacyDrawing, and ignores drawingHF. chartsheet also ignores drawingHF.

formula1 and formula2 under data validation follow the dedicated validation grammar, and both honor xml:space.

## Scenarios, protected ranges, and chart protection

Scenario inputCells allow at most 255 decoded characters in val, default numFmtId to 0, store the display format that was active at capture time, and still run when deleted is true. Each scenario allows 32 input cells, count from 1 to 32, and scenario names are unique per sheet. user runs 1 through 54 characters; comment up to 255. scenarios current and show indexes must stay below the child scenario count.

protectedRange names are unique, start with a letter, use a restricted character set, span 1 through 255 characters, and sqref must list at least one area. securityDescriptor under protectedRange is unsupported.

Chart sheet sheetProtection content=true does not block edits to chart elements.

## OLE objects and web publish items

objectPr disabled does not stop macros. oleObject progId is shorter than 39 characters with letter-first identifiers and periods only as punctuation. link is a formula capped at 8192 decoded characters. shapeId is 1 through 67098623 on a Picture shape. Office extensions ObjectID, DrawAspect, and Type describe identity, draw aspect, and embedded versus external storage. At most 65535 oleObject children are allowed.

webPublishItem limits title, destinationFile, and divId string lengths, requires non-empty destination and div ids, ids from 1 through 2147483647, sourceObject only for pivotTable, query, or label source types (using defined-name rules), and sourceRef only when sourceType is range.

## Viewer checklist

- Cap smart-tag strings and a single tag per cell; dedupe cell watches by address.
- Map customSheetView scale to zoom and apply worksheet guid and colorId rules.
- Parse validation formulas separately; keep deleted scenario inputs at run time.
- Enforce protected-range naming; ignore securityDescriptor on chart and worksheet protection quirks.
- Validate OLE progId, link, and picture shapeId; honor web-publish sourceType gating.