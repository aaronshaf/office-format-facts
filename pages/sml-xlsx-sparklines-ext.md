---
id: "sml/xlsx-sparklines-ext"
title: "SpreadsheetML sparklines — extension groups (MS-XLSX §2.4.8, §2.6.6–§2.6.9, §2.7.3–§2.7.5)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["sparklineGroups", "sparklineGroup", "sparklines", "sparkline", "colorSeries", "colorNegative", "colorAxis", "colorMarkers", "colorFirst", "colorLast", "colorHigh", "colorLow"]
facts: ["sml.xlsxSpark.chapterRole","sml.xlsxSpark.extPlacement","sml.xlsxSpark.vocabNamespace","sml.xlsxSpark.groupsContainer","sml.xlsxSpark.groupChildOrder","sml.xlsxSpark.colorChildren","sml.xlsxSpark.groupFormula","sml.xlsxSpark.manualAxisBounds","sml.xlsxSpark.lineWeight","sml.xlsxSpark.groupType","sml.xlsxSpark.emptyCellPolicy","sml.xlsxSpark.dateAxis","sml.xlsxSpark.markerFlag","sml.xlsxSpark.pointHighlightFlags","sml.xlsxSpark.axisVisibilityFlags","sml.xlsxSpark.axisMinMaxEnum","sml.xlsxSpark.groupUid","sml.xlsxSpark.sparklinesContainer","sml.xlsxSpark.sparklineChildren","sml.xlsxSpark.cellPlacementSingleCell","sml.xlsxSpark.groupScopeBehavior","sml.xlsxSpark.sharedAxisBehavior","sml.xlsxSpark.groupSheetScope"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Sparklines — extension groups

**What a viewer does with it:** read the sparkline groups from the worksheet extension list, build one model per group (display settings plus member sparklines), and paint each member inside its anchor cell using the group's settings.

## Where the data lives

| Piece | Role |
|-------|------|
| Host | worksheet `extLst`, ext entry `{05C60535-1F16-4FD2-B633-F4F36F0B64E0}` |
| Child | `sparklineGroups` (`CT_SparklineGroups`) |
| Vocabulary | 2009 Excel extension namespace (`office/spreadsheetml/2009/9/main`) |

The model is a four-level tree: `sparklineGroups` → `sparklineGroup` → `sparklines` → `sparkline`. Groups are scoped to the sheet that carries them.

## Group record

Each `sparklineGroup` opens with optional color children in a fixed order, then an optional date-range formula, then exactly one `sparklines` list. The color children are `colorSeries`, `colorNegative`, `colorAxis`, `colorMarkers`, `colorFirst`, `colorLast`, `colorHigh`, and `colorLow`. None of them may carry an `auto` attribute, so every color is explicit.

Group attributes and their defaults:

| Attribute | Type / values | Default |
|-----------|---------------|---------|
| `type` | `line`, `column`, `stacked` | `line` |
| `displayEmptyCellsAs` | `span`, `gap`, `zero` | `zero` |
| `minAxisType`, `maxAxisType` | `individual`, `group`, `custom` | `individual` |
| `lineWeight` | double, 0 to 1584 points | 0.75 |
| `manualMin`, `manualMax` | double; allowed only when the matching axis type is `custom` | absent |
| `dateAxis`, `markers`, `high`, `low`, `first`, `last`, `negative`, `displayXAxis`, `displayHidden`, `rightToLeft` | boolean | `false` |
| `xr2:uid` | GUID; all-or-none across sibling groups, values distinct | optional |

## Member sparklines

`sparklines` holds one or more `sparkline` children. Each `sparkline` has:

- an optional data-source formula (`xm:f`): a single-sheet area or a qualified defined name; a single-sheet area must cover one row or one column;
- a required location (`xm:sqref`) that must name exactly one cell.

Display settings never appear on the member record. A viewer that wants per-cell styling has to look at group membership, not at the sparkline itself.

## Rendering notes

- The `type` enumeration picks the drawing routine: line, column, or 100% stacked column.
- The empty-cell policy applies to the whole group: interpolate (`span`), leave a gap, or plot zero.
- `group` axis scaling makes every member share one computed range, so members are comparable; `individual` scales each cell on its own data; `custom` reads the bound from `manualMin` or `manualMax`.
- Highlight flags pair with colors: `high`/`colorHigh`, `low`/`colorLow`, `first`/`colorFirst`, `last`/`colorLast`, `negative`/`colorNegative`.
- Count ceilings on the container lists are very large; treat them as sanity limits, not typical sizes.
