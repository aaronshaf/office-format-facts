---
id: "sml/xlsx-named-sheet-views-packaging"
title: "SpreadsheetML named sheet views — packaging (MS-XLSX §2.1.19, §2.3.8)"
format: "OOXML SpreadsheetML (MS-XLSX)"
elements: ["namedSheetViews", "namedSheetView", "nsvFilter", "columnFilter", "sortRules"]
facts: ["sml.xlsxNsvPkg.chapterRole","sml.xlsxNsvPkg.partPresence","sml.xlsxNsvPkg.contentType","sml.xlsxNsvPkg.relationshipType","sml.xlsxNsvPkg.noOutboundRels","sml.xlsxNsvPkg.rootElement","sml.xlsxNsvPkg.vocabNamespace","sml.xlsxNsvPkg.collectionShape","sml.xlsxNsvPkg.viewIdentity","sml.xlsxNsvPkg.nameLength","sml.xlsxNsvPkg.nameGrammar","sml.xlsxNsvPkg.reservedNamePrefix","sml.xlsxNsvPkg.nsvFilterPerAutofilter","sml.xlsxNsvPkg.autofilterScopeOnly","sml.xlsxNsvPkg.nsvFilterAttributes","sml.xlsxNsvPkg.columnFilterChild","sml.xlsxNsvPkg.sortRulesChild","sml.xlsxNsvPkg.columnIdGroup","sml.xlsxNsvPkg.sortRuleChoice","sml.xlsxNsvPkg.worksheetAssociation"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Named sheet views — packaging

**What a viewer does with it:** locate the per-worksheet Named Sheet Views part, parse `namedSheetViews`, and treat each `namedSheetView` as a labeled snapshot of AutoFilter sort/filter state.

## Part wiring

| Piece | Role |
|-------|------|
| Content type | `application/vnd.ms-excel.namedsheetviews+xml` |
| Relationship | implicit worksheet link (`office/2019/04/relationships/namedSheetView`) |
| Root | `namedSheetViews` (`CT_NamedSheetViews`) |
| Outbound rels | none to other MS-XLSX parts |

Presence of the part implies at least one stored view on that sheet. Vocabulary lives in the 2019 `namedsheetviews` namespace.

## View and filter shape

Each `namedSheetView` needs a unique `name` (1–127 chars, grammar constraints, avoid `_xlnsv.*` reserved prefix) plus a GUID `id`. Under it, `nsvFilter` elements hold:

- `filterId` (bind to AutoFilter uid), optional unused `ref`, and `tableId` (table id or `0` for sheet-owned filters)
- `columnFilter` children with `colId` / `id`
- optional `sortRules` with up to 64 `sortRule` entries (`sortCondition` or `richSortCondition`)

Only AutoFilter-related state is stored; cell bodies and charts stay outside this part.