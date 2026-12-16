---
id: "odf/paragraph-layout"
title: "ODF paragraph layout (alignment, indents, spacing, breaks)"
format: "OpenDocument Text"
elements: ["style:paragraph-properties"]
facts: ["odf.p.align","odf.p.indents","odf.p.margins","odf.p.line-height","odf.p.keep","odf.p.breaks","odf.p.writing-mode","odf.p.layout.viewer","odf.p.autoTextIndent","odf.p.contextualSpacingRules","odf.p.textAlignLast","odf.p.orphansAndWidows","odf.p.lineHeight.precedence","odf.p.lineHeight.percentBase","odf.p.lineHeight.verticalAlign","odf.p.lineHeight.snapToLayoutGrid","odf.p.lineHeight.emptyParagraph","odf.p.lineHeight.registerTrue","odf.p.lineHeight.loProportionalVsFixed","odf.p.page1MarginTopPreserved"]
tests: ["corpus/odt/t15-paragraph-indents-spacing.odt","corpus/odt/t16-page-break-keep.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF paragraph layout

**What a viewer does with it:** merge `style:paragraph-properties` down the default, parent, and automatic style chain, then compute alignment, first-line indents, additive/contextual vertical margins, line height, and orphan/widow/keep/break constraints.

## Alignment, direction, and indents

`fo:text-align` selects `start` (default), `end`, `left`, `right`, `center`, or `justify`. When `fo:text-align` is present (ignored otherwise), `fo:text-align-last` aligns the final line (`start` default, `center`, `justify`), and `style:justify-single-word` (boolean, default `false`) governs single-word stretching on justified lines. `style:writing-mode` on `style:paragraph-properties` accepts all 10 ODF 1.4 tokens: horizontal (`lr-tb`, `lr`, `rl-tb`, `rl`), vertical (`tb-rl`, `tb`, `tb-lr`), sideways (`sideways-lr`, `sideways-rl`), and inherited (`page`).

`fo:margin-left`, `fo:margin-right`, and `fo:text-indent` hold signed lengths (or percentages referencing the parent style); a negative `fo:text-indent` pulls line 1 left for hanging indents. When `style:auto-text-indent="true"`, the layout computes the first-line indent from font metrics and ignores `fo:text-indent` on the same element.

## Vertical margins and line height

Unlike OOXML, `fo:margin-bottom` adds to the next paragraph's `fo:margin-top` rather than collapsing. Moreover, Page 1 `fo:margin-top` handling in LibreOffice Writer is gated by the `settings.xml` `ooo:configuration-settings` boolean `<config:config-item config:name="AddParaTableSpacingAtStart">`: when `true` or omitted (modern default), Writer preserves `fo:margin-top` on the first flow block of Page 1; when explicitly `false` (legacy compatibility ODTs), Page 1 `fo:margin-top` collapses to `0`; continuation pages 2+ always collapse `fo:margin-top` after a soft page wrap. Setting `style:contextual-spacing="true"` drops spacing to zero only when both consecutive paragraphs evaluate `style:contextual-spacing="true"`, occupy the same content area (`<text:section>` forms a content-area boundary), and share a named common ancestor style (via `style:parent-style-name` or `text:cond-style-name`) that itself carries `style:contextual-spacing="true"` (walking through a root style like `Standard` without the flag does not match).

`fo:line-height` accepts `'normal'`, a percentage (such as `150%`, multiplying the font height of the tallest character on each line rather than inheriting a computed parent length), or a `nonNegativeLength`. `'normal'` disables both `style:line-height-at-least` (minimum line box height) and `style:line-spacing` (fixed extra gap inserted strictly between consecutive lines, not above line 1); an explicit length or percentage on `fo:line-height` also overrides both attributes. `style:vertical-align` (`top`, `middle`, `bottom`, `auto`, `baseline`) positions mixed-size spans and `as-char` frames inside the line box, `style:snap-to-layout-grid` (default `true`) snaps lines to multiples of `style:layout-grid-base-height + style:layout-grid-ruby-height` when the page layout grid mode is `'line'` or `'both'`, and `style:register-true="true"` locks baselines to the page layout's `style:register-truth-ref-style-name` vertical grid. Empty `<text:p/>` elements still reserve one full line box from their resolved font size and line-height properties. LibreOffice Writer places proportional `fo:line-height` (`>100%`) and `style:line-spacing` extra leading below the line (matching Word rather than CSS half-leading), while fixed-length `fo:line-height` clips taller glyphs and `as-char` frames vertically.

## Keep, orphans/widows, and breaks

`fo:keep-with-next` and `fo:keep-together` accept `auto` or `always` (linking to the next block or preventing intra-paragraph page splits). `fo:break-before` and `fo:break-after` accept `auto`, `column`, or `page`. `fo:orphans` and `fo:widows` specify `nonNegativeInteger` minimum trailing lines before a break and opening lines after a break (XSL `'inherit'` is disallowed).

## Viewer checklist

- Inherit `style:paragraph-properties` from default and parent styles before applying automatic style overrides.
- Sum consecutive `fo:margin-bottom` + `fo:margin-top` values unless all three `style:contextual-spacing` conditions hold, and check `AddParaTableSpacingAtStart` in `settings.xml` (preserve Page 1 `fo:margin-top` when `true`/omitted, collapse when explicitly `false`, always collapse on continuation pages 2+).
- Let `style:auto-text-indent="true"` override `fo:text-indent`, and let `fo:line-height="normal"` suppress `style:line-height-at-least` and `style:line-spacing`.
