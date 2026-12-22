---
id: "odf/spreadsheet-filter-elements"
title: "ODF spreadsheet filter elements (ODF 1.4 Part 3 §9.5)"
format: "ODF 1.4 Schema"
elements: ["table:filter","table:filter-and","table:filter-or","table:filter-condition","table:filter-set-item"]
facts: ["odf.filterElements.filterElement","odf.filterElements.filterAndOrElements","odf.filterElements.filterConditionElement","odf.filterElements.filterSetItemElement","odf.filterElements.conditionSourceModes","odf.filterElements.displayDuplicatesAndTarget","odf.filterElements.operatorsAndDataTypes","odf.filterElements.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF spreadsheet filter elements

**What a viewer does with it:** read `table:filter` on database or data-pilot source ranges, evaluate AND/OR condition trees or external condition ranges, apply field-bound operators and optional value sets, then hide non-matching rows or copy matches to an optional target range.

## Filter container (§9.5.1–§9.5.2)

`table:filter` holds criteria applied to every row of a `table:database-range` or `table:source-cell-range`. Rows where any condition fails are hidden.

| Attribute | Role |
|-----------|------|
| `table:condition-source` | `self` (default): criteria in child elements; `cell-range`: criteria encoded in `table:condition-source-range-address` |
| `table:condition-source-range-address` | Absolute range whose first row labels filtered columns and whose following rows encode predicates |
| `table:display-duplicates` | Whether duplicate matches appear in results (default `true`) |
| `table:target-range-address` | Optional absolute output range (sheet name required; `$` markers optional) |

Child elements: `table:filter-and`, `table:filter-condition`, and `table:filter-or`.

## AND/OR nesting (§9.5.3–§9.5.4)

- **`table:filter-and`:** logical AND over children; parents are `table:filter` or `table:filter-or`; children are `table:filter-condition` or `table:filter-or`.
- **`table:filter-or`:** logical OR over children; parents are `table:filter` or `table:filter-and`; children are `table:filter-and` or `table:filter-condition`.

## Filter condition (§9.5.5)

`table:filter-condition` is a single predicate with attributes `table:case-sensitive` (default `false`, strings only), `table:data-type` (default `text`), `table:field-number`, `table:operator`, and `table:value`, plus optional `table:filter-set-item` children.

- **Attribute mode:** compare the field column using `table:operator`, `table:value`, and `table:data-type`.
- **Set mode:** when any `table:filter-set-item` children exist, ignore the three attributes above and treat the condition as text equality against the union of set values (producers may still emit `operator="="`, the first set value, and `data-type="text"` for OpenDocument 1.1 compatibility).
- **Data pilot:** color-based conditions (`text-color`, `data-style-color`, `background-color`) under `table:data-pilot-table` are ignored.

## Filter set item (§9.5.6)

`table:filter-set-item` carries only `table:value` and lists one permitted cell value for set-membership tests.

## Condition source modes

With `table:condition-source="cell-range"`, read predicates from the named range: column labels on row one, AND within each subsequent row, OR across rows. A source row is shown when at least one condition row passes every predicate for the labeled columns.

## Display duplicates and target range

- **`table:display-duplicates`:** defaults to `true`; when `false`, suppress duplicate matches in the presented result.
- **`table:target-range-address` absent:** hide rows that fail the filter on the source range.
- **`table:target-range-address` present:** write matching output to that absolute range while keeping all source rows visible.

## Operators and data types

`table:field-number` picks the column within the database range. Comparisons use `table:operator` and `table:value`:

| Category | Operators |
|----------|-----------|
| Relational / text | `=`, `!=`, `<`, `>`, `<=`, `>=`, `begins`, `!begins`, `ends`, `!ends`, `contains`, `!contains` |
| Emptiness | `empty`, `!empty` |
| Rank | `top values`, `bottom values`, `top percent`, `bottom percent` (`table:value` gives *n* or a percentage) |
| Regex | `match`, `!match` (`table:value` holds the pattern) |

`table:data-type` selects `text`, `number`, or color kinds (`text-color`, `data-style-color`, `background-color` with `window-font-color` or `transparent` where applicable). Color filters allow only `=` and `!=`.

## Viewer checklist

- Resolve whether criteria live in filter children or in `table:condition-source-range-address` (AND per row, OR across rows in cell-range mode).
- Walk the AND/OR tree; bind each leaf with `table:field-number` and prefer set items over attribute predicates when present.
- Match operators to `table:data-type`, apply `table:case-sensitive` for strings, and ignore color conditions under data-pilot tables.
- Default `table:display-duplicates` to showing duplicates; hide failing rows unless a target range captures output separately.