---
id: "odf/numbering"
title: "ODF lists"
format: "OpenDocument Text"
elements: ["text:list","text:list-item"]
facts: ["odf.list.structure","odf.list-level-style","odf.list.continue"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF lists

**What a viewer does with it:** prefix list item paragraphs with markers defined by list styles and keep counters aligned across nesting.

## Structure

`text:list` references a `text:style-name` that defines numbering or bullets per level (`text:list-level-style-number` and related style children). Items are `text:list-item` elements containing paragraphs or headings; nested `text:list` opens a deeper level.

## Levels and formats

Each list level style picks a `text:level` (1-based) and `style:num-format` (digits, letters, roman, …). `text:start-value` can override the first counter for that level.

## Continuation

`text:continue-numbering` false restarts numbering for the list. `text:continue-list` resumes numbering from another list with a compatible style.

## Viewer checklist

- Increase effective level when entering a nested list inside a list item.
- Track counters per list style and level unless continuation attributes break the chain.
- Combine prefix, label, and suffix text from the list style when painting markers.