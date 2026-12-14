---
id: "odf/paragraph-layout"
title: "ODF paragraph layout (alignment, indents, spacing, breaks)"
format: "OpenDocument Text"
elements: ["style:paragraph-properties"]
facts: ["odf.p.align","odf.p.indents","odf.p.margins","odf.p.line-height","odf.p.keep","odf.p.breaks","odf.p.writing-mode","odf.p.layout.viewer"]
tests: ["corpus/odt/t15-paragraph-indents-spacing.odt","corpus/odt/t16-page-break-keep.odt"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF paragraph layout

**What a viewer does with it:** merge `style:paragraph-properties` down the paragraph's style chain and apply FO-based margins, line height, and break properties.

## Alignment, direction, and indents

`fo:text-align` picks `start`, `end`, `left`, `right`, `center`, or `justify`, while `style:writing-mode` (`lr-tb`, `rl-tb`, `page`, etc.) governs directionality.

`fo:margin-left`, `fo:margin-right`, and `fo:text-indent` hold signed lengths. A negative `fo:text-indent` creates a hanging first line relative to `fo:margin-left`.

## Vertical margins and line height

Unlike OOXML, `fo:margin-bottom` and the following paragraph's `fo:margin-top` add together vertically in LibreOffice Writer unless `style:contextual-spacing="true"` zeroes spacing between consecutive paragraphs sharing the same style.

`fo:line-height` accepts percentages (such as `150%`) or fixed lengths; `style:line-height-at-least` sets a floor and `style:line-spacing` adds extra leading.

## Keep and break properties

`fo:keep-with-next="always"` binds a block to the next block across page boundaries, `fo:keep-together="always"` prevents splitting a paragraph across pages, and `fo:break-before` / `fo:break-after` (`auto`, `column`, `page`) trigger explicit breaks.

## Viewer checklist

- Inherit `style:paragraph-properties` from default and parent styles before reading automatic style overrides.
- Sum consecutive vertical paragraph margins unless `style:contextual-spacing="true"` applies.
- Translate negative `fo:text-indent` directly into a left-shifted first line box.
