---
id: "odf/advanced-table-cells"
title: "ODF advanced table cells (ODF 1.4 Part 3 §9.3)"
format: "ODF 1.4 Schema"
elements: ["table:cell-range-source","table:detective","table:operation","table:highlighted-range"]
facts: ["odf.advancedTableCells.roleAndComposition","odf.advancedTableCells.cellRangeSourceElement","odf.advancedTableCells.cellRangeSourceFilterAttributes","odf.advancedTableCells.cellRangeSourceSpanCache","odf.advancedTableCells.cellRangeSourceLinkAttributes","odf.advancedTableCells.detectiveContainer","odf.advancedTableCells.operationElement","odf.advancedTableCells.operationOrderingAndNames","odf.advancedTableCells.highlightedRangeElement","odf.advancedTableCells.highlightedRangeAttributes","odf.advancedTableCells.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF advanced table cells

**What a viewer does with it:** paint cell values and merges from the table model; ignore detective tracing metadata and external-range link markers unless you are building an editor that replays import behavior.

## Concepts

Section 9.3 adds optional elements inside normal table cells. A `table:cell-range-source` marker sits in the first cell of a block that was linked to a named or database range in another spreadsheet file; sibling cells in the block hold the imported values. A `table:detective` wrapper stores which tracing steps ran and which rectangles were emphasized in the authoring UI—precedent arrows, dependent arrows, or error highlighting. None of this metadata replaces stored cell content; it documents how the file was edited or connected.

## Elements

| Element | Parent | Role |
|---------|--------|------|
| `table:cell-range-source` | `table:table-cell`, `table:covered-table-cell` | Anchor for an external named or database range link |
| `table:detective` | same two cell kinds | Container for tracing snapshots |
| `table:operation` | `table:detective` | One ordered detective step |
| `table:highlighted-range` | `table:detective` | One highlighted rectangle from tracing or validation |

`table:cell-range-source`, `table:operation`, and `table:highlighted-range` have no child elements. `table:detective` may contain any number of `table:operation` and `table:highlighted-range` children in either order. A single cell may list several operations.

## Attributes

### `table:cell-range-source`

- `table:name` — string identifier of the remote named or database range.
- `table:filter-name` and `table:filter-options` — opaque strings describing which foreign format filter and options the producer used; not standardized.
- `table:last-column-spanned` and `table:last-row-spanned` — positive integers giving the last-known width and height of the linked area; may be stale if the remote range changed size.
- `table:refresh-delay` — duration for scheduled automatic refresh in authoring tools.
- `xlink:actuate`, `xlink:href`, `xlink:type` — locate the external document; viewers should not dereference them.

### `table:operation`

- `table:index` — non-negative integer ordering among sibling operations under one detective.
- `table:name` — on operations, one of the five detective opcodes (`trace-dependents`, `remove-dependents`, `trace-precedents`, `remove-precedents`, `trace-errors`).

### `table:highlighted-range`

- `table:cell-range-address` — address of the once-highlighted rectangle.
- `table:contains-error` — boolean, default `false`; `true` if the range had an evaluation error when recorded.
- `table:direction` — `from-another-table`, `from-same-table`, or `to-another-table`.
- `table:marked-invalid` — boolean marking the parent cell invalid; when used it must appear alone (no other attributes on the same element). Visual emphasis is implementation-defined.

Highlighted-range entries are snapshots from calculation or tracing time and can disagree with the live sheet.

## Viewer checklist

- Draw cell text and merges from `table:table-cell` content; skip `table:detective` subtrees entirely.
- Treat `table:cell-range-source` as archival link data—render values already in the package, never fetch the external target.
- Do not resize the grid from `table:last-column-spanned` or `table:last-row-spanned` when they conflict with real merges.
- Ignore filter-name and filter-options strings.
- Respect the lone-attribute rule for `table:marked-invalid` on `table:highlighted-range`.
- Do not paint arrows or colored ranges from `table:operation` or `table:highlighted-range` in a read-only viewer.