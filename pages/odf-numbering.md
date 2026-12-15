---
id: "odf/numbering"
title: "ODF lists"
format: "OpenDocument Text"
elements: ["text:list","text:list-item","text:list-style"]
facts: ["odf.list.structure","odf.list-item","odf.list-level-style","odf.list.continue","odf.list.nesting","odf.list.viewer","odf.list.numberedParagraph","odf.list.bulletAndImageLevels","odf.list.startValueScopes","odf.list.levelPositionAndAlignment","odf.outlineStyle.chapterNumbering","odf.list.labelFontMetricsLine1"]
tests: ["corpus/odt/t09-numbered-list.odt","corpus/odt/t12-numbering-override.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF lists

**What a viewer does with it:** resolve `text:list` nesting depth, maintain per-style counters across `text:continue-list` / `text:start-value` boundaries, and position numeric, bullet, image, and chapter-outline markers.

## Structure, nesting, and continuation

`text:list` carries `text:style-name` (targeting `text:list-style`), `text:continue-numbering`, optional `text:continue-list`, and `xml:id`, and contains `text:list-header` and `text:list-item` (`text:start-value`, `text:style-override`, `xml:id`; holding `text:p`, `text:h`, nested `text:list`, `text:number`, `text:soft-page-break`). Uncontained lists start at level 1 and nested `text:list` elements increment depth by 1; lists inside `table:table-cell` or `draw:text-box` reset to level 1, and omitted levels inherit from the nearest lower defined level.

`text:continue-list` (an IDREF matching `xml:id`) takes precedence over `text:continue-numbering`; when `text:continue-list` is absent, `text:continue-numbering="true"` resumes a preceding list with the same style. Deprecated `text:numbered-paragraph` (`text:list-id`, `text:level` default `1`, `text:style-name`, `text:continue-numbering`, `text:start-value`, `xml:id`; wrapping `text:p`, `text:h`, `text:number`) provides a flat list alternative.

## Level styles, alignment, and start values

Inside `text:list-style`:

- `text:list-level-style-number` defines `text:level` (1-based `positiveInteger`), `style:num-format` (`1|a|A|i|I|...`), `style:num-letter-sync`, ODF 1.4 `style:num-list-format-name`, `text:start-value` (`nonNegativeInteger`, default `1`), `style:num-prefix`, `style:num-suffix`, `text:display-levels`, and `text:style-name`, plus children `style:list-level-properties` and `style:text-properties`.
- `text:list-level-style-bullet` uses `text:level`, `text:bullet-char`, `text:bullet-relative-size`, `style:num-prefix`, `style:num-suffix`, and `text:style-name`. `text:list-level-style-image` loads via `xlink:href` (`xlink:type`, `xlink:show`, `xlink:actuate`) or `office:binary-data` and sizes via `fo:width` / `fo:height` on `style:list-level-properties`.
- `style:list-level-properties` chooses `text:list-level-position-and-space-mode`: `label-alignment` (child `style:list-level-label-alignment` with `text:label-followed-by` `listtab|space|nothing`, `text:list-tab-stop-position`, `fo:margin-left`, `fo:text-indent`, overridden by paragraph style indents when present) vs `label-width-and-position` (`text:space-before`, `text:min-label-width`, `text:min-label-distance`, plus `fo:text-align`).

`text:start-value` (`nonNegativeInteger`, `0` permitted) sets initial counts on `text:list-level-style-number` and `text:outline-level-style` (default `1`), and resets counters on `text:list-item`, `text:numbered-paragraph`, and `text:h`. In `office:styles`, `text:outline-style/text:outline-level-style` numbers `text:h` headings whenever their paragraph style lacks `style:list-style-name`. The resolved font metrics of a list or outline level's label (`text:style-name` or direct `style:text-properties`) participate in the paragraph's line-1 box height during pagination and rendering.

## Viewer checklist

- Track counters per `(list-style, level)` key, resetting to level 1 inside `table:table-cell` or `draw:text-box`.
- Honor `text:continue-list` ahead of `text:continue-numbering`, and apply `text:start-value` overrides (including `0`).
- Combine `style:num-prefix`, `text:display-levels`, and `style:num-suffix`, and resolve `text:outline-style` for headings without list styles.
