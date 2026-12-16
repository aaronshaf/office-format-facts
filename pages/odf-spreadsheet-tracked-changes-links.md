---
id: "odf/spreadsheet-tracked-changes-links"
title: "ODF spreadsheet consolidation, DDE links, and change tracking (ODF 1.4 §9.7–§9.9)"
format: "ods"
elements: ["table:consolidation","table:dde-links","table:dde-link","office:dde-source","table:tracked-changes","table:insertion","table:dependencies","table:dependency","table:deletions","table:cell-content-deletion","table:change-deletion","table:deletion","table:cut-offs","table:insertion-cut-off","table:movement-cut-off","table:movement","table:source-range-address","table:target-range-address","table:change-track-table-cell","table:cell-content-change","table:cell-address","table:previous"]
facts: ["odf.calctrack.consolidationElement","odf.calctrack.consolidationFunctions","odf.calctrack.consolidationLinkAndLabels","odf.calctrack.consolidationRanges","odf.calctrack.ddeLinksContainer","odf.calctrack.ddeLinkStructure","odf.calctrack.trackedChangesRoot","odf.calctrack.insertionRecord","odf.calctrack.deletionRecord","odf.calctrack.dependencyGraph","odf.calctrack.deletionsContainers","odf.calctrack.cutOffRecords","odf.calctrack.movementRecord","odf.calctrack.cellContentChangeRecord","odf.calctrack.cellAddressNumeric","odf.calctrack.changeTrackTableCell","odf.calctrack.acceptanceStateAndRejection","odf.calctrack.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF spreadsheet consolidation, DDE links, and change tracking

**What a viewer does with it:** evaluate `table:consolidation` blocks from their source ranges and aggregate function, restore cached DDE link values from `table:dde-links`, and replay the `table:tracked-changes` log so that pending, accepted, and rejected edits, cut-offs, and moves render correctly in an ODS spreadsheet.

## Consolidation (§9.7)

`odf.calctrack.consolidationElement`: `table:consolidation` is a leaf element that can appear in several containers, including `office:spreadsheet`. All of its inputs are attributes; it has no children.

`odf.calctrack.consolidationFunctions`: `table:function` selects one of eleven named aggregates. Ten of them are numeric (`average`, `countnums`, `max`, `min`, `product`, `stdev`, `stdevp`, `sum`, `var`, `varp`) and `count` is the exception that also counts text. The two standard-deviation and two variance names differ only in whether the inputs are treated as a sample or as the full population. Any other string is implementation-defined.

`odf.calctrack.consolidationLinkAndLabels`: `table:link-to-source-data` (default false) keeps the consolidated block refreshable from its sources. `table:use-labels` is `none` (default), `row`, `column`, or `both`; an enabled axis matches cells by equal row or column label rather than by identical relative offset.

`odf.calctrack.consolidationRanges`: `table:source-cell-range-addresses` lists one or more source ranges; `table:target-cell-address` gives the single anchor where output begins.

## DDE links (§9.8)

`odf.calctrack.ddeLinksContainer`: `table:dde-links` is a parameterless container of `table:dde-link` entries, usable in the same containers as consolidation. Each entry stores the DDE source and the data from its last connection, which is the only offline value available for formulas that reference the link.

`odf.calctrack.ddeLinkStructure`: a `table:dde-link` has no attributes and two children: an `office:dde-source` and a `table:table` cache. The cache is unnamed and unstyled; only the value attributes of its cells are read and the cell elements stay empty. The same `office:dde-source` element also marks a whole table or a text section as DDE-linked.

## Change tracking (§9.9)

`odf.calctrack.trackedChangesRoot`: one `table:tracked-changes` sits under `office:spreadsheet`. Its `table:track-changes` boolean (default false) states whether tracking is active, and its children form an ordered log: cell content changes, deletions, insertions, and movements.

`odf.calctrack.insertionRecord`: `table:insertion` records `table:count` (default 1) inserted rows, columns, or tables starting at `table:position` on sheet `table:table`; `table:type` is `row`, `column`, or `table`. Its children are change info, deletions, and dependencies.

`odf.calctrack.deletionRecord`: `table:deletion` mirrors the insertion record with `table:type` values `row`, `column`, or `table`. When several rows or columns go away together, each one gets its own element and only the first carries `table:multi-deletion-spanned` with the total.

`odf.calctrack.dependencyGraph`: `table:dependencies` holds `table:dependency` children whose `table:id` names earlier changes that must be handled first. It appears under cell content changes, deletions, insertions, and movements.

`odf.calctrack.deletionsContainers`: `table:deletions` contains `table:cell-content-deletion` (optional `table:id` linking to an earlier change on the same cell) and `table:change-deletion` (the `table:id` of a change this one removes).

`odf.calctrack.cutOffRecords`: `table:cut-offs` sits inside a deletion and lists `table:insertion-cut-off` (an insertion removed after tracking) and `table:movement-cut-off` (a movement removed after tracking). Movement cut-offs use an inclusive start and an exclusive end when several rows or columns are cut together.

`odf.calctrack.movementRecord`: `table:movement` moves a cell or cell range from a `table:source-range-address` to a `table:target-range-address`. Both address elements are leaves that name the sheet with `table:table`; single cells use row and column while ranges use start and end counterparts (inferred from the attribute lists).

`odf.calctrack.cellContentChangeRecord`: `table:cell-content-change` identifies one edited cell with `table:cell-address` and stores the overwritten content in `table:previous`, which may carry a `table:id` pointing to an earlier change on the same cell.

`odf.calctrack.cellAddressNumeric`: change records address cells by numeric `table:table`, `table:row`, and `table:column`, never by A1 text. The numeric form can name positions beyond the valid cell range.

`odf.calctrack.changeTrackTableCell`: `table:change-track-table-cell` is the snapshot carried by deletions and `table:previous`. It stores typed value attributes (the usual `office:value-type` family), an optional formula, and matrix span attributes, plus one `text:p` used as display text.

`odf.calctrack.acceptanceStateAndRejection`: `table:acceptance-state` is `accepted`, `pending` (default), or `rejected` on cell content changes, deletions, insertions, and movements. `table:rejecting-change-id` names the rejected earlier change that a record replaced.

## Viewer checklist

`odf.calctrack.viewerChecklist` (inferred): load DDE caches first, resolve each consolidation from its source list, anchor, function, and label mode, walk the change log in order while honoring dependencies, apply cut-offs and multi-deletion spans so removed structure is not drawn, and show previous content only for pending or rejected entries.
