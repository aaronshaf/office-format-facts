---
id: "odf/decorations-borders"
title: "ODF run decorations, colors, and borders"
format: "OpenDocument Text"
elements: ["style:text-properties","style:paragraph-properties"]
facts: ["odf.text.underline","odf.text.linethrough","odf.text.position","odf.text.color","odf.text.background","odf.border.shorthand","odf.border.padding","odf.decorations.viewer","odf.border.doubleLineWidths","odf.background.imageAndPrecedence","odf.text.highlightVsShading","odf.box.shadow"]
tests: ["corpus/odt/t20-decorations-borders.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF decorations, colors, and borders

**What a viewer does with it:** decode underline and line-through property sets, parse vertical offset and scale percentages in `style:text-position`, resolve window-contrast ink and layered backgrounds/images, tokenize border shorthands and double-line widths, and apply text or box shadows.

## Underlines, line-through, and text position

On `style:text-properties`, underlining and strikethrough share parallel attribute sets:

- **Style (`style:text-underline-style`, `style:text-line-through-style`):** `none`, `solid`, `dotted`, `dash`, `long-dash`, `dot-dash`, `dot-dot-dash`, `wave`.
- **Type (`style:text-underline-type`, `style:text-line-through-type`):** `single`, `double`, or deprecated `none`.
- **Width (`style:text-underline-width`, `style:text-line-through-width`):** `auto`, `bold`, `thin`, `medium`, `thick`, `dash`, percentage, `positiveInteger`, or `positiveLength`.
- **Color & mode:** `font-color` or `#rrggbb`, and `continuous` or `skip-white-space`; line-through adds `style:text-line-through-text` (`/` or `X`).

`style:text-position` encodes `super`/`sub` or a signed offset percentage followed by an optional glyph scale percentage (such as `super 58%`), resetting to `0% 100%` or `0%`.

## Colors, highlights, and backgrounds

When `style:use-window-font-color="true"` is set, select automatic contrast ink instead of literal `fo:color` (`#RRGGBB`). Core ODF uses `fo:background-color` (`#RRGGBB` or `transparent`) on both `style:text-properties` and `style:paragraph-properties` for highlights and character shading without a second attribute; LibreOffice adds `loext:char-shading-value` alongside `fo:background-color` on imported OOXML shaded runs.

`style:background-image` (`xlink:href` or child `office:binary-data`, `style:repeat` `repeat|no-repeat|stretch`, `style:position`, `draw:opacity`, `style:filter-name`) is canceled by `fo:background-color="transparent"`, while a present `draw:fill` suppresses both `fo:background-color` and `style:background-image`.

## Borders, double widths, padding, and shadows

`fo:border` and edge overrides (`fo:border-top`, `fo:border-bottom`, `fo:border-left`, `fo:border-right`) use `'none'` or `'<width> <style> <#rrggbb>'`, where width is a length or `thin|medium|thick` and style is `none`, `hidden`, `solid`, `dotted`, `dashed`, `double`, `groove`, `ridge`, `inset`, or `outset` (e.g., `1.5pt solid #0000ff`). For `double` borders, `style:border-line-width` and edge variants (`-top`, `-bottom`, `-left`, `-right`) give `<inner-length> <gap-length> <outer-length>`, and `style:join-border` merges identical borders across consecutive paragraphs. `fo:padding*` sets non-negative inner offsets.

Drop shadows use `'none'` or `'[#rrggbb] <x-offset> <y-offset> [<blur-radius>]'` (`inherit` disallowed) via `style:shadow` (boxes) and `fo:text-shadow` (`style:text-properties`).

## Viewer checklist

- Check `style:use-window-font-color` before `fo:color`, and honor `draw:fill` > `fo:background-color="transparent"` > `style:background-image`.
- Parse optional second scale percentages from `style:text-position`.
- Tokenize three-part `fo:border*` strings and apply `style:border-line-width*` when style is `double`.
