---
id: "odf/label-ranges-datapilot-field-reference"
title: "ODF label ranges and DataPilot field references (ODF 1.4 Part 3 §9.4.9–§9.4.10, §9.6.16)"
format: "ODF 1.4 Schema"
elements: ["table:label-ranges","table:label-range","table:data-pilot-field-reference"]
facts: ["odf.labelRangesDatapilotFieldRef.roleAndScope","odf.labelRangesDatapilotFieldRef.labelRangesContainer","odf.labelRangesDatapilotFieldRef.labelRangeElement","odf.labelRangesDatapilotFieldRef.labelRangeAttributesAndGeometry","odf.labelRangesDatapilotFieldRef.fieldReferenceElement","odf.labelRangesDatapilotFieldRef.fieldReferenceMemberSelection","odf.labelRangesDatapilotFieldRef.fieldReferenceMemberComparisons","odf.labelRangesDatapilotFieldRef.fieldReferenceTotalAndIndexTypes","odf.labelRangesDatapilotFieldRef.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF label ranges and DataPilot field references

**What a viewer does with it:** display cached spreadsheet and pivot cell values as stored; ignore `table:label-ranges` / `table:label-range` formula naming helpers and leave `table:data-pilot-field-reference` transforms to recalculation engines.

## Concepts

Two optional ODF table features store calculation-time metadata rather than display geometry. First, `table:label-ranges` and `table:label-range` pair header cells with data cells so formulas can look up ranges by label text instead of raw coordinates. Second, `table:data-pilot-field-reference` attaches relative, cumulative, or total-normalized calculation modes to a DataPilot field. Neither construct changes how a static viewer paints already-evaluated table cells.

## Elements

| Element | Parent | Role |
|---------|--------|------|
| `table:label-ranges` | `office:spreadsheet`, `office:text`, `office:drawing`, `office:presentation`, `office:chart` | Container for label-range definitions |
| `table:label-range` | `table:label-ranges` | Maps one label cell range to one data cell range |
| `table:data-pilot-field-reference` | `table:data-pilot-field` | Configures relative or percentage pivot calculation |

`table:label-ranges` takes no attributes and allows only `table:label-range` children. Both `table:label-range` and `table:data-pilot-field-reference` allow no child elements.

## Attributes

### `table:label-range`

- `table:label-cell-range-address` — `cellRangeAddress` identifying the cells holding header labels.
- `table:data-cell-range-address` — `cellRangeAddress` identifying the data cells referenced by those labels.
- `table:orientation` — `row` (labels for rows) or `column` (labels for columns). For `row`, both ranges should align in vertical position and height; for `column`, they should align in horizontal position and width.

### `table:data-pilot-field-reference`

- `table:field-name` — string naming the category column whose members drive the reference calculation.
- `table:member-type` — `named`, `previous`, or `next`. With `named`, the comparison uses `table:member-name`; with `previous` or `next`, it picks the adjacent visible member of the referenced category column while skipping empty members.
- `table:member-name` — string naming the target member when `table:member-type` is `named`.
- `table:type` — selects how each cell value is transformed:
  - `none` — keeps the value unmodified.
  - `member-difference` — subtracts the chosen member's value.
  - `member-percentage` — divides by the chosen member's value (error on zero divisor, empty shown as `0`; first shown value under `previous` and last shown value under `next` equal `1`).
  - `member-percentage-difference` — subtracts the chosen member's value and divides the difference by that chosen member's value.
  - `running-total` — adds the result to the sum of preceding members in the reference field's sort order.
  - `row-percentage` — divides by the row total (using the specific data field's total when multiple data fields are present; error on zero divisor).
  - `column-percentage` — divides by the column total under the same multi-data-field and zero-divisor rules.
  - `total-percentage` — divides by the data field's grand total (error on zero divisor).
  - `index` — computes `(result * grandTotal) / (rowTotal * columnTotal)` (error on zero divisor).

## Viewer checklist

- Render cached pivot cell values directly from the DataPilot output cells; do not recompute `table:data-pilot-field-reference` expressions.
- Treat `table:data-pilot-field-reference` as recalculation-engine metadata only.
- Ignore `table:label-ranges` and `table:label-range` during display; they exist solely as a formula naming convenience.
