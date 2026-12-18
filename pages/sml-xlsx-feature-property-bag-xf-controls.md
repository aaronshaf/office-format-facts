---
id: "sml/xlsx-feature-property-bag-xf-controls"
title: "SpreadsheetML Feature Property Bag XF complements and checkbox controls (MS-XLSX §2.3.9)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["xfComplement", "DXFComplement", "XFComplements", "XFComplement", "XFControls", "Checkbox", "CT_XfComplement", "CT_DXFComplement"]
facts: ["sml.xlsxFeatureBagXf.mappedArray","sml.xlsxFeatureBagXf.xfComplementPayload","sml.xlsxFeatureBagXf.cellControlLink","sml.xlsxFeatureBagXf.checkboxDefaultStates","sml.xlsxFeatureBagXf.stylesExtensionBridge","sml.xlsxFeatureBagXf.dxfMappedArray","sml.xlsxFeatureBagXf.dxfComplementIndex","sml.xlsxFeatureBagXf.dxfExtensionBridge","sml.xlsxFeatureBagXf.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML Feature Property Bag XF complements

**What a viewer does with it:** follow style-sheet complement extensions into the bag part, walk the `MappedFeaturePropertyBags` array, and render checkbox cell controls using the XFComplement → XFControls → Checkbox graph.

## Cell xfs

`xfComplementExt` exposes `xfComplement/@i`, which selects a slot in the XFComplements root array. The referenced `XFComplement` bag must link forward to `XFControls` and then `CellControl`.

## Checkbox defaults

Checkbox bags optionally store a `default` integer with states false, true, or empty. Missing defaults mean false.

## Differential formats

`DXFComplements` provides a parallel mapped array for dxfs. `DXFComplementExt` attaches the same `XFComplement` payloads to conditional-formatting differentials.

## Viewer checklist

1. Parse complement extensions.
2. Resolve root index bags.
3. Map `@i` through `MappedFeaturePropertyBags`.
4. Walk to Checkbox metadata.
5. Apply default state on control insertion.