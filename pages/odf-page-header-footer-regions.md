---
id: "odf/page-header-footer-regions"
title: "ODF page header and footer regions (ODF 1.4 Part 3 §16)"
format: "ODF 1.4 Schema"
elements: ["style:footer","style:footer-first","style:header-left","style:footer-left","style:region-left","style:region-center","table:background","svg:definition-src"]
facts: ["odf.pageHeaderFooterRegions.formattingInStyles","odf.pageHeaderFooterRegions.footerElement","odf.pageHeaderFooterRegions.footerFirstElement","odf.pageHeaderFooterRegions.leftPageHeaderFooter","odf.pageHeaderFooterRegions.leftAndCenterRegions","odf.pageHeaderFooterRegions.tableBackground","odf.pageHeaderFooterRegions.svgDefinitionSource"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF page header and footer regions

**What a viewer does with it:** choose the right footer (default, first-page, or left-page) for each page, lay out its left and center regions, and resolve the style references that formatting depends on.

## Styles hold the formatting (§16.1)

Formatting properties are stored in styles so that content stays separate from appearance and one style change reaches every object that uses it. Styles and font face declarations are referenced by `style:name`, and the referenced definition should live in the same part as the reference or in the styles part.

## Footer variants (§16.12, §16.13, §16.14, §16.15)

All footers and headers sit inside `style:master-page` (§16.9). Each variant takes `style:display` (§19.475).

| Element | Used for |
|---------|----------|
| `style:footer` | Default footer content. |
| `style:footer-first` | Footer for the first page the page style applies to. "First" follows application order, not page numbers. If a different page style with its own first-page footer applies in between, each application gets its own first page. |
| `style:header-left`, `style:footer-left` | Content for left-hand pages when it differs from the right-hand page. |

The footer content model is shared across variants. It allows `style:region-left`, `style:region-center`, and `style:region-right` regions, plus block content (tables, paragraphs, headings, lists, sections, tracked changes) and index, bibliography, table-of-contents, and field-declaration children.

## Regions (§16.16, §16.17)

- **`style:region-left`:** left-aligned part of a header or footer. Contains `text:p` paragraphs and no attributes.
- **`style:region-center`:** center-aligned part, with the same shape.

The right-aligned region (§16.18) is a sibling with the same shape and is covered separately.

## Table background (§16.22)

`table:background` sits inside `table:table-template` and names a table style through `table:style-name`. The style paints behind the table wherever cells are transparent. It has no children.

## Font definition source (§16.27)

`svg:definition-src` sits inside `style:font-face` and points at an external SVG font definition via `xlink:href`. Its behavior, including the `xlink:actuate` and `xlink:type` attributes, follows the SVG font section that the ODF text references. It has no children.

## Viewer checklist

- Resolve every `style:name` reference used by header and footer content in the content part first, then in the styles part.
- Pick the footer per page: first-page variant by application order when it exists, otherwise left-page variant on left pages, otherwise the default `style:footer`. Honor `style:display` on each.
- Lay out `style:region-left` paragraphs flush left and `style:region-center` paragraphs centered in the band.
- Paint `table:background` only where table cells are transparent.
- Load `svg:definition-src` through `xlink:href` only when the viewer supports SVG fonts.
