---
id: "odf/numbering"
title: "ODF lists"
format: "OpenDocument Text"
elements: ["text:list","text:list-item","text:list-style"]
facts: ["odf.list.structure","odf.list-item","odf.list-level-style","odf.list.continue","odf.list.nesting","odf.list.viewer"]
tests: ["corpus/odt/t09-numbered-list.odt","corpus/odt/t12-numbering-override.odt"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF lists

**What a viewer does with it:** prefix list item paragraphs with markers defined by list styles and keep counters aligned across nesting.

## Structure

`text:list` references a `text:style-name` pointing to a `<text:list-style>` definition, which contains `<text:list-level-style-number>` (or bullet/image siblings) per level; `<style:list-level-properties>` sits inside `<text:list-level-style-number>`.

List items are `text:list-item` (or `text:list-header`) elements containing `text:p`, `text:h`, or nested `text:list` blocks. Entering a nested `text:list` inside a `text:list-item` increases the effective level.

## Levels and formats

Each `<text:list-level-style-number>` selects a 1-based `text:level` and `style:num-format` (`1`, `a`, `A`, `i`, `I`, …). `text:start-value` overrides the initial counter for that level, while `style:num-prefix`, `style:num-suffix`, and `text:display-levels` control how ancestor levels and punctuation appear in the marker.

## Continuation

`text:continue-numbering="false"` restarts numbering for the list. `text:continue-list` resumes numbering from another list with a compatible style.

## Viewer checklist

- Increase effective level when entering a nested `text:list` inside a `text:list-item`.
- Track counters per `(list-style, level)` key unless continuation attributes break the chain.
- Combine `style:num-prefix`, `text:display-levels`, and `style:num-suffix` from the list style when painting markers.
