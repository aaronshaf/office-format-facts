---
id: "sml/xlsx-slicer-styles"
title: "SpreadsheetML slicer styles (MS-XLSX §2.3.2.4)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["slicerStyles", "slicerStyle", "slicerStyleElements", "style", "dxfId"]
facts: ["sml.xlsxSlicerStyle.chapterRole","sml.xlsxSlicerStyle.builtinVsUser","sml.xlsxSlicerStyle.tableStyleExtension","sml.xlsxSlicerStyle.userStyleNameBinding","sml.xlsxSlicerStyle.slicerStyleElements","sml.xlsxSlicerStyle.elementTypeUniqueness","sml.xlsxSlicerStyle.dxfIdResolution","sml.xlsxSlicerStyle.styleTypeEnum","sml.xlsxSlicerStyle.mapSelectedWithData","sml.xlsxSlicerStyle.mapNoDataSlots","sml.xlsxSlicerStyle.hoverSlots","sml.xlsxSlicerStyle.crossFilterStyleInteraction","sml.xlsxSlicerStyle.showItemsWithDataAtTop","sml.xlsxSlicerStyle.showItemsWithNoData","sml.xlsxSlicerStyle.stylesPartPlacement","sml.xlsxSlicerStyle.slicerViewStyleAttr","sml.xlsxSlicerStyle.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML slicer styles

**What a viewer does with it:** resolve `CT_Slicer/@style` to built-in or user-defined slicer styles, blend them with a base table style, and paint eight `ST_SlicerStyleType` slots including hover and no-data variants.

## Built-in and user styles

Built-in names ride on the slicer view. User styles live under `slicerStyles` in the Styles part as `CT_SlicerStyle` rows whose `name` must reference a non-pivot, non-table `CT_TableStyle`. `slicerStyleElements` holds one `CT_SlicerStyleElement` per style type, optionally pointing `dxfId` into the global `dxfs` list.

## Cross-filter styling

The eight style types cover selected and unselected items with or without data, each with a hovered counterpart. `ST_SlicerCacheCrossFilter` decides whether no-data slots apply and how empty items sort relative to data-bearing buttons.

## Viewer checklist

- Load `slicerStyles` from `styles.xml`.
- Resolve `@style` on each worksheet slicer.
- Merge base table dxfs with slicer extension dxfs.
- Choose the slot from selection, `nd`, hover, and cross-filter mode.