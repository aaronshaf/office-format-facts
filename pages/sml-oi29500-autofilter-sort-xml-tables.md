---
id: "sml/oi29500-autofilter-sort-xml-tables"
title: "SpreadsheetML AutoFilter, sort, and XML table mapping: MS-OI29500 notes (Part 1 §18.3.1.91, §18.3.2, §18.5)"
format: "Office Open XML SpreadsheetML (AutoFilter, sort conditions, table styles, XML map columns)"
elements: ["sortCondition","dateGroupItem","dynamicFilter","filter","filterColumn","filters","iconFilter","tableStyleInfo","xmlColumnPr","singleXmlCell","xmlCellPr","xmlPr"]
facts: ["sml.oi29500AutofilterSortXmlTables.dateGroupItemDefaults","sml.oi29500AutofilterSortXmlTables.dynamicFilterValPair","sml.oi29500AutofilterSortXmlTables.filterValRequired","sml.oi29500AutofilterSortXmlTables.filterColumnColId","sml.oi29500AutofilterSortXmlTables.filtersChoiceAndCalendar","sml.oi29500AutofilterSortXmlTables.iconFilterIconId","sml.oi29500AutofilterSortXmlTables.sortConditionCustomList","sml.oi29500AutofilterSortXmlTables.tableStyleInfoNameAndStripes","sml.oi29500AutofilterSortXmlTables.xmlColumnPrPaths","sml.oi29500AutofilterSortXmlTables.xmlColumnPrDenormalized","sml.oi29500AutofilterSortXmlTables.singleXmlCellIds","sml.oi29500AutofilterSortXmlTables.xmlCellPrUniqueName","sml.oi29500AutofilterSortXmlTables.xmlPrPathAndMap"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# AutoFilter, custom sort lists, and XML table properties

**What a viewer does with it:** apply Excel defaults and bounds on filter criteria, custom sort lists, structured table styling, and XML-mapped table or single-cell connections.

## AutoFilter criteria

dateGroupItem supplies default month and day 1 and default time fields 0 when attributes are missing.

dynamicFilter requires val below maxVal when both appear, mandates val whenever maxVal is required, and omits maxVal entirely when it is not needed.

Each filter child under filters must carry val. filterColumn colId is a zero-based index within the width of the parent autoFilter ref.

Under filters, Excel treats filter entries and dateGroupItem entries as alternatives, not a mixed sequence. calendarType is ignored, and the saka calendar value behaves like none.

iconFilter iconId must stay below the icon count of the chosen icon set.

## Sort conditions and table presentation

sortCondition customList is an escaped string of at most 255 UTF-16 code units after escapes are expanded.

tableStyleInfo name is 1 through 255 characters. Omitted showColumnStripes, showFirstColumn, showLastColumn, and showRowStripes default to false.

## XML mapping on tables and single cells

xmlColumnPr xpath decoded length stays under 32000 characters; mapId is greater than 0 and below 2147483647. denormalized does not change behavior because non-repeating mapped nodes are always repeated down the column.

singleXmlCell id runs 1 through 4294967294 and connectionId is at most 2147483647.

xmlCellPr requires uniqueName from 1 through 255 characters.

xmlPr xpath length is greater than 0 and less than 32000; mapId is 1 through 2147483647 inclusive.

## Viewer checklist

- Default date group parts and enforce dynamicFilter val and maxVal pairing.
- Require filter val; keep colId inside the filtered range width.
- Treat filters children as a choice; ignore calendarType and map saka to none.
- Cap custom sort lists and table style names; default stripe flags off.
- Validate XML xpath and mapId ranges on table columns and singleXmlCell mappings.