---
id: "sml/xlsx-timeline-styles"
title: "SpreadsheetML timeline styles (MS-XLSX §2.3.5.4)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["timelineStyles", "timelineStyle", "timelineStyleElements", "style", "dxfId"]
facts: ["sml.xlsxTimelineStyle.chapterRole","sml.xlsxTimelineStyle.builtinVsUser","sml.xlsxTimelineStyle.builtinNameTokens","sml.xlsxTimelineStyle.tableStyleExtension","sml.xlsxTimelineStyle.userStyleNameBinding","sml.xlsxTimelineStyle.timelineStyleElements","sml.xlsxTimelineStyle.elementTypeUniqueness","sml.xlsxTimelineStyle.dxfIdResolution","sml.xlsxTimelineStyle.styleTypeEnum","sml.xlsxTimelineStyle.mapSelectionLabel","sml.xlsxTimelineStyle.mapTimeLevel","sml.xlsxTimelineStyle.mapPeriodLabels","sml.xlsxTimelineStyle.mapTimeBlocks","sml.xlsxTimelineStyle.defaultTimelineStyle","sml.xlsxTimelineStyle.stylesPartPlacement","sml.xlsxTimelineStyle.timelineViewStyleAttr","sml.xlsxTimelineStyle.scrollPositionChrome","sml.xlsxTimelineStyle.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# SpreadsheetML timeline styles

**What a viewer does with it:** resolve `CT_Timeline/@style` to a built-in or user-defined timeline style, merge it with a base table style, and paint seven `ST_TimelineStyleType` slots for labels, period rows, and time blocks.

## Built-in and user styles

Twelve built-in names (`TimelineStyleLight1`–`Light6`, `TimelineStyleDark1`–`Dark6`) can sit directly on the view. User styles live under `timelineStyles` in the Styles part as `CT_TimelineStyle` rows whose `name` must reference a non-pivot, non-table `CT_TableStyle`. `timelineStyleElements` holds `CT_TimelineStyleElement` children, each mapping a style type to an optional `dxfId` in the global `dxfs` list.

## Visual slots

| Token | Role |
|-------|------|
| `selectionLabel` | Caption for the active date interval (honor `showSelectionLabel`) |
| `timeLevel` | Granularity header (honor `showTimeLevel`) |
| `periodLabel1` / `periodLabel2` | Upper and lower period caption rows |
| `selectedTimeBlock` / `unselectedTimeBlock` | Segments inside or outside the cache selection |
| `selectedTimeBlockSpace` | Gap styling when filtering is non-contiguous |

`defaultTimelineStyle` on `CT_TimelineStyles` names the workbook default for new views. `scrollPosition` on the view only affects which blocks are visible, not which style tokens apply.

## Viewer checklist

- Load `timelineStyles` from `styles.xml`.
- Resolve `@style` on each worksheet timeline.
- Merge base table dxfs with timeline extension dxfs.
- Respect visibility flags when painting label slots.