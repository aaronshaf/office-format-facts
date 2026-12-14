---
id: "odf/tabs-breaks"
title: "ODF tab stops, inline spaces, and line breaks"
format: "OpenDocument Text"
elements: ["style:tab-stops","style:tab-stop","text:tab","text:line-break","text:s","text:soft-page-break"]
facts: ["odf.tabStops","odf.tabStopDistance","odf.tab.inline","odf.lineBreak","odf.spaces.repeated","odf.softPageBreak","odf.tabsBreaks.viewer"]
tests: ["corpus/odt/t22-tabs-breaks-spaces.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF tab stops, spaces, and breaks

**What a viewer does with it:** resolve custom `style:tab-stop` positions and `style:tab-stop-distance` fallback spacing, expand `text:s` space runs safely after XML whitespace folding, and treat `text:soft-page-break` as a non-binding hint.

## Tab stops

Paragraph properties define `style:tab-stops/style:tab-stop` with `style:position`, `style:type` (`left`, `center`, `right`, `char`), optional decimal alignment character (`style:char`), and leader styling (`style:leader-style`, `style:leader-text`). Automatic fallback intervals come from `style:tab-stop-distance`.

## Inline spaces and breaks

Because ODF follows standard XML whitespace folding, repeated spaces live inside `<text:s text:c="N"/>` (default `c = 1` when omitted). `<text:tab/>` jumps to the next stop, `<text:line-break/>` forces a line break within `text:p`, and `<text:soft-page-break/>` is a writer pagination cache ignored during fresh layout.

## Viewer checklist

- Expand `<text:s/>` with omitted `text:c` to one space character.
- Honor `<text:line-break/>` inside the current paragraph without ending paragraph spacing rules.
- Ignore cached `<text:soft-page-break/>` markers during layout reflow.
