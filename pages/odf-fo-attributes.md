---
id: "odf/fo-attributes"
title: "ODF fo attributes (ODF 1.4 Part 3 §19.232–§19.246)"
format: "ODF 1.4 Schema"
elements: ["style:columns","style:column","style:list-level-label-alignment","draw:text-box","text:alphabetical-index-source","text:bibliography-configuration"]
facts: ["odf.foAttributes.hostMap","odf.foAttributes.columnCountAndGap","odf.foAttributes.columnSegmentIndents","odf.foAttributes.columnSegmentDefaults","odf.foAttributes.indexSortLocale","odf.foAttributes.listLabelIndent","odf.foAttributes.textBoxSizeOverrides","odf.foAttributes.textBoxValueSpaceAndPercentBase","odf.foAttributes.xslCompatNamespaceLimits","odf.foAttributes.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF fo attributes (fo:column-count–fo:text-indent)

**What a viewer does with it:** resolve each `fo:` attribute in this slice against its host element before applying it. Section columns take their count and gutter from `style:columns`, per-column spacing comes from `style:column`, list label positions come from `style:list-level-label-alignment`, text box size overrides and growth caps come from `draw:text-box`, and locale codes for sorting come from the alphabetical index and bibliography configuration elements.

## Concepts

Part 3 §19.232–§19.246 covers the `fo:` attributes that ODF reuses from XSL formatting-object vocabulary. The names match XSL properties, but in ODF each one is attached to a specific element and carries its own datatype, default, and allowed forms. The ODF XSL-compatible namespace further narrows which keywords and percentage forms are accepted, so viewers should not apply XSL cascade rules to these names.

## Columns

- `fo:column-count` on `style:columns` — a positive integer giving how many columns the section uses.
- `fo:column-gap` on `style:columns` — a length for the gutter between columns. It is consulted only when the `style:columns` element has no individual `style:column` children.
- `fo:start-indent`, `fo:end-indent`, `fo:space-before`, and `fo:space-after` on `style:column` — lengths for the leading indent, trailing indent, and vertical spacing of one column. The horizontal gap between two adjacent columns is the trailing indent of the first plus the leading indent of the next.
- Default for all four spacing attributes is `0cm`.

## Index and bibliography sort locale

On `text:alphabetical-index-source` and `text:bibliography-configuration`:

- `fo:language` — a language code from the ISO 639 family, with a wider range than the XSL original.
- `fo:country` — a country code.
- `fo:script` — a script code, to be written only when the language tag rules call for it.
- `fo:language` may be ignored unless `fo:country` is present with it, and `fo:script` may be ignored unless `fo:language` is present with it.

## List label alignment

On `style:list-level-label-alignment`:

- `fo:margin-left` — the left margin for wrapped text lines in a list item.
- `fo:text-indent` — an offset applied to the first line.
- The first line sits at `fo:text-indent` plus `fo:margin-left`, and that point is also where the label aligns. `text:min-label-width` counts as zero for this alignment.
- These values apply only to list paragraphs whose own paragraph style does not set `fo:text-indent` or `fo:margin-left`.

## Text box size overrides

On `draw:text-box`:

- `fo:min-width` and `fo:min-height` replace the width and height the surrounding `draw:frame` supplies through its `svg:width` and `svg:height`.
- `fo:max-width` and `fo:max-height` cap growth once a minimum is set. The box stops enlarging at the cap, and each maximum uses the same unit family as its paired minimum.

## Value space and percentage bases

All four text box size attributes accept either a length or a percentage. A percentage resolves against the nearest container in this order:

1. The surrounding table cell (or table box for the minimum pair), when the anchor sits in a table.
2. The enclosing text box, when the anchor sits in another text box.
3. Otherwise, the page or window, using the width for width attributes and the height for height attributes.

## Namespace restrictions

In the ODF XSL-compatible namespace:

- `fo:column-gap` and `fo:end-indent` accept neither `inherit` nor percentages.
- `fo:language` and `fo:script` accept neither `inherit` nor `none`.
- `fo:max-height` and `fo:max-width` do not accept `none`.

A viewer should treat these forms as unsupported there rather than resolving them through an XSL cascade.

## Viewer checklist

- Dispatch each `fo:` name by its enclosing element before interpreting it.
- Lay out section columns from `fo:column-count`, using `fo:column-gap` only when no `style:column` children exist.
- Compute inter-column gaps as trailing indent plus next leading indent, defaulting omitted spacing to `0cm`.
- Use the language, country, and script triple for index and bibliography collation, honouring the pairing rules.
- Place list labels at `fo:text-indent` plus `fo:margin-left`, yielding to a paragraph style's own indents.
- Apply text box minimums over the frame size and stop growth at the matching maximum.
- Resolve percentage sizes against the table cell, enclosing text box, or page or window, in that order, on the matching axis.
