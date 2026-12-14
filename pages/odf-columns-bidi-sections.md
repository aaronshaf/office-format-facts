---
id: "odf/columns-bidi-sections"
title: "ODF columns, writing modes, outline levels, and sections"
format: "OpenDocument Text"
elements: ["style:columns","style:writing-mode","text:h","text:section","text:table-of-content"]
facts: ["odf.columns","odf.writingMode","odf.language","odf.heading.outline","odf.text.section","odf.toc","odf.columnsBidi.viewer","odf.columns.geometryAndSeparator","odf.section.displayAndSource","odf.writingMode.layoutScopes","odf.heading.numberingOverrides","odf.bidi.marginAndIndentDirection"]
tests: ["corpus/odt/t24-columns-bidi-sdt.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF columns, writing modes, and sections

**What a viewer does with it:** size equal or proportional `style:columns`, resolve ODF 1.4 `style:writing-mode` across layout scopes, track 1-based headings and numbering overrides, and traverse conditional or linked `text:section` and `text:table-of-content` containers.

## Multi-column geometry and separators

`style:columns` appears on `style:page-layout-properties`, `style:section-properties`, and `style:graphic-properties`, declaring `fo:column-count` and uniform `fo:column-gap` when individual `style:column` children are omitted. Explicit `style:column` entries carry proportional `style:rel-width` (`N*`) alongside `fo:start-indent`, `fo:end-indent`, `fo:space-before`, and `fo:space-after`. Optional `style:column-sep` draws a divider (`style:style`: `none`, `solid`, `dotted`, `dashed`, `dot-dashed`; `style:height`: `0%..100%`, default `100%`; `style:vertical-align`: `top`, `middle`, `bottom`; `style:width`, `style:color`), while `text:dont-balance-text-columns` on `style:section-properties` disables automatic column balancing.

## Writing modes, BiDi direction, and languages

ODF 1.4 `style:writing-mode` accepts 10 tokens across `style:page-layout-properties`, `style:section-properties`, `style:table-properties`, `style:table-cell-properties`, `style:paragraph-properties`, and `style:graphic-properties`: horizontal (`lr-tb`, `lr`, `rl-tb`, `rl`), vertical (`tb-rl`, `tb`, `tb-lr`), sideways (`sideways-lr`, `sideways-rl`), and inherited (`page`). `rl-tb` selects right-to-left inline progression; `rl-tb` and `tb-rl` also order section columns and table columns right-to-left, while `page` inherits from the enclosing section or page layout.

Physical `fo:margin-left` and `fo:margin-right` stay fixed physical left and right edges regardless of writing mode, whereas `fo:text-indent` indents line 1 from the inline start edge (right side in `rl-tb`) and `fo:text-align` `start`/`end` flip with inline direction. `fo:language`, `fo:country`, and `fo:script` (plus `-asian` and `-complex` variants) on `style:text-properties` record script locales.

## Headings, sections, and TOC

`text:h/@text:outline-level` is a 1-based `positiveInteger` (default `1` when omitted), paired with `text:restart-numbering` (boolean, default `false`), `text:start-value`, and `text:is-list-header` (boolean, default `false`; `true` omits the chapter number marker).

`text:section` (`text:name`, `text:style-name`, `text:protected`, `text:protection-key`, `text:display` in `true|none|condition` defaulting to `true`, `text:condition`, `xml:id`) wraps block content and may open with mutually exclusive `text:section-source` (`xlink:href`, `text:section-name`, `text:filter-name`) or `office:dde-source` ahead of cached blocks. `text:table-of-content/text:index-body` stores cached formatted heading paragraphs and page references.

## Viewer checklist

- Descend into `text:section` and `text:index-body` during paragraph traversal, skipping hidden `text:display="none"` (or false conditional) sections.
- Map `style:writing-mode="rl-tb"` to RTL paragraph BiDi base direction while keeping `fo:margin-left`/`right` physical.
- Support all 10 ODF 1.4 `style:writing-mode` tokens and 1-based `text:h/@text:outline-level` overrides.
