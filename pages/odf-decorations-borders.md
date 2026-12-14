---
id: "odf/decorations-borders"
title: "ODF run decorations, colors, and borders"
format: "OpenDocument Text"
elements: ["style:text-properties","style:paragraph-properties"]
facts: ["odf.text.underline","odf.text.linethrough","odf.text.position","odf.text.color","odf.text.background","odf.border.shorthand","odf.border.padding","odf.decorations.viewer"]
tests: ["corpus/odt/t20-decorations-borders.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF decorations, colors, and borders

**What a viewer does with it:** decode underline and line-through attributes, split percentage scale values in `style:text-position`, respect automatic window font color flags, and parse border shorthands and padding.

## Underlines, line-through, and text position

Underlining separates line pattern (`style:text-underline-style`), single/double weight (`style:text-underline-type`), thickness (`style:text-underline-width`), and color (`style:text-underline-color` or `font-color`). Strikethrough mirrors this split via `style:text-line-through-style` and `style:text-line-through-type`.

`style:text-position` accepts a keyword (`super`/`sub`) or signed vertical offset percentage plus an optional glyph scale percentage such as `super 58%`. Normal text resets to `0% 100%` or `0%`.

## Ink color and background fill

When `style:use-window-font-color="true"` is present, pick automatic window contrast color rather than a literal `fo:color` `#RRGGBB`. Span highlights and paragraph shading both use `fo:background-color` (`#RRGGBB` or `transparent`).

## Borders and padding

`fo:border` and edge-specific attributes (`fo:border-top`, `fo:border-bottom`, `fo:border-left`, `fo:border-right`) use the CSS-style `<width> <style> <color>` shorthand or `none`. `fo:padding*` sets inner offsets between content glyphs and border edges.

## Viewer checklist

- Check `style:use-window-font-color` before applying `fo:color`.
- Parse both offset and optional scale tokens from `style:text-position`.
- Tokenize three-part `fo:border*` strings cleanly for width, line style, and hex color.
