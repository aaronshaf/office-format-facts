---
id: "odf/tabs-breaks"
title: "ODF tab stops, inline spaces, and line breaks"
format: "OpenDocument Text"
elements: ["style:tab-stops","style:tab-stop","text:tab","text:line-break","text:s","text:soft-page-break"]
facts: ["odf.tabStops","odf.tabStopDistance","odf.tab.inline","odf.lineBreak","odf.spaces.repeated","odf.softPageBreak","odf.tabsBreaks.viewer","odf.tabStops.inheritanceOverride","odf.breaks.lineVsBlockPageColumn","odf.spaces.whitespaceNormalization","odf.hyphens.unicodeChars","odf.hyphenation.properties","odf.tabStops.originAndLineBreakReset"]
tests: ["corpus/odt/t22-tabs-breaks-spaces.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF tab stops, inline spaces, and line breaks

**What a viewer does with it:** replace (rather than merge) inherited `style:tab-stops`, honor `style:tab-stop-distance` from `style:default-style`, normalize XML whitespace while expanding `text:s`, distinguish line breaks from block breaks, and handle Unicode hyphens and hyphenation properties.

## Tab stops and inheritance

`style:paragraph-properties/style:tab-stops` lists `style:tab-stop` entries (`style:position` `nonNegativeLength` from paragraph start, `style:type` in `left|center|right|char`, alignment character `style:char`, `style:leader-style` in `none|solid|dotted|dash|long-dash|dot-dash|dot-dot-dash|wave`, `style:leader-type` in `none|single|double`, `style:leader-width` as `auto|bold|thin|medium|thick|dash|percent|length`, `style:leader-color` as `'font-color'|#rrggbb`, and `style:leader-text`). A child style that declares `style:tab-stops` replaces its parent's `style:tab-stops` list completely with zero inherited entries carried over; only an absent `style:tab-stops` inherits the parent's list.

`style:tab-stop-distance` (`nonNegativeLength` automatic stop interval) is evaluated only inside `style:default-style`. Inline `<text:tab/>` inside `text:p` accepts an optional non-negative `text:tab-ref` hint (`0` = paragraph start margin, `1+` = 1-based stop index; layout engines compute effective stops from styles). Left `style:tab-stop` positions are cumulative offsets from the paragraph's left origin, and each hard `<text:line-break/>` resets the cursor and restarts tab-stop consumption from the first stop.

## Whitespace folding, breaks, and hyphenation

Raw XML whitespace (`U+0009`, `U+000D`, `U+000A`) converts to `U+0020`, paragraph boundaries trim, and adjacent spaces collapse to one. Consequently, `N` repeated spaces serialize as one literal space plus `<text:s text:c="N-1"/>` (omitted `text:c` defaults to `1`).

Empty `<text:line-break/>` forces a line wrap inside the current paragraph, whereas hard page/column breaks live on `style:paragraph-properties` or `style:table-properties` via `fo:break-before` and `fo:break-after` (`auto`, `column`, `page`). `<text:soft-page-break/>` is a cached layout hint for text extraction and accessibility, not a hard break directive; dynamic pagination must ignore it to avoid over-breaking when font metrics differ.

Soft hyphens (`U+00AD`), non-breaking hyphens (`U+2011`), and non-breaking spaces (`U+00A0`) are encoded directly as Unicode text characters inside `text:p` and `text:span` without wrapper elements. Hyphenation controls use `fo:hyphenate` (boolean), `fo:hyphenation-remain-char-count`, and `fo:hyphenation-push-char-count` on `style:text-properties`, alongside `fo:hyphenation-ladder-count` (`no-limit` or `positiveInteger`) and `fo:hyphenation-keep` (`auto` or `page`) on `style:paragraph-properties`.

## Viewer checklist

- Replace parent `style:tab-stops` wholesale when a child style defines its own `style:tab-stops`, and read `style:tab-stop-distance` from `style:default-style`.
- Expand `<text:s/>` with omitted `text:c` to `1` space while folding raw XML whitespace outside `text:s`.
- Honor `<text:line-break/>` inside the current paragraph (restarting left `style:tab-stop` consumption from the first stop on the new line) and ignore cached `<text:soft-page-break/>` markers during layout reflow.
