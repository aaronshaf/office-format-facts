---
id: "odf/openformula-labels-intersection"
title: "OpenFormula quoted labels and intersections (ODF 1.4 §5.10)"
format: "ods"
elements: ["QuotedLabel","AutomaticIntersection","table:label-range","table:label-cell-range-address","table:data-cell-range-address"]
facts: ["odf.of.labels.quotedLabelRole","odf.of.labels.definedLookupOrder","odf.of.labels.automaticLookupGate","odf.of.labels.automaticLookupScan","odf.of.labels.automaticLookupDirection","odf.of.labels.rowOrColumnInference","odf.of.labels.implicitIntersection","odf.of.labels.automaticRange","odf.of.labels.automaticIntersection","odf.of.labels.viewerChecklist"]
tests: []
written_from: "spec-cache section text (§5.10), paraphrased"
---

# OpenFormula quoted labels and intersections

**What a viewer does with it:** resolve a quoted label to a column or row through defined label ranges first, then through the gated automatic search, then apply implicit intersection, automatic ranges, or the `!!` label intersection, per §5.10.

## Quoted label and defined lookup (§5.10.1–5.10.2)

`odf.of.labels.quotedLabelRole`: a quoted label is cell text whose role (column or row) comes from the label range it sits in.

`odf.of.labels.definedLookupOrder`: column label ranges are searched before row label ranges; the formula's own sheet takes precedence on name collisions.

## Automatic lookup (§5.10.3)

`odf.of.labels.automaticLookupGate`: automatic lookup runs only for unmatched labels, and only when `HOST-AUTOMATIC-FIND-LABELS` is true.

`odf.of.labels.automaticLookupScan`: same-sheet cells are scanned column by column; candidates are ranked by squared grid distance.

`odf.of.labels.automaticLookupDirection`: Match1 and Match2 are tracked by direction and chosen by the stated preference rules, including the upper-left preference.

`odf.of.labels.rowOrColumnInference`: a match with text directly above or below it is a row label; otherwise a column label. Automatic labels reduce interoperability.

## Intersection and ranges (§5.10.4–5.10.6)

`odf.of.labels.implicitIntersection`: a single label in a scalar slot intersects with the formula cell's row (column label) or column (row label).

`odf.of.labels.automaticRange`: in a non-scalar argument, an automatic label expands to the contiguous non-empty run beneath or to the right; one empty cell right after the label is skipped, any other gap stops the range.

`odf.of.labels.automaticIntersection`: `label !! label` resolves one row label and one column label and returns their cell intersection; anything other than exactly one cell is an Error.

## Viewer checklist

`odf.of.labels.viewerChecklist`: defined lookup order, gated and literal automatic search, inference, intersection and range rules, and the one-cell Error rule.
