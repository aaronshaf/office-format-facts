---
id: "odf/page-layout"
title: "ODF master pages, page layouts, and headers/footers"
format: "OpenDocument Text"
elements: ["style:page-layout","style:page-layout-properties","style:master-page","style:header","style:footer","style:header-first"]
facts: ["odf.page-layout","odf.page.geometry","odf.master-page","odf.master-page.apply","odf.header-footer","odf.header-footer.display","odf.page.margin-model","odf.page.viewer"]
tests: ["corpus/odt/t13-page-layout-landscape.odt","corpus/odt/t14-headers-footers-titlepg.odt"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF master pages and page layouts

**What a viewer does with it:** pair each page with a `style:master-page`, read its referenced `style:page-layout`, and carve out inline header and footer boxes from the page margins.

## Page layouts and master pages

`style:page-layout` lives under `office:automatic-styles` (usually inside `styles.xml`). Its `style:page-layout-properties` child specifies `fo:page-width`, `fo:page-height`, `style:print-orientation` (`portrait` or `landscape`), and four `fo:margin-*` attributes.

`style:master-page` inside `office:master-styles` links a master name (such as `Standard`) to a `style:page-layout-name` and optional `style:next-style-name` for subsequent pages. Attaching `style:master-page-name` to a paragraph or table style forces a page break and activates that master page.

## Headers, footers, and margin geometry

Headers and footers sit inline inside `style:master-page` via `style:header`, `style:footer`, `style:header-left`, `style:footer-left`, and (ODF 1.3+) `style:header-first` and `style:footer-first`. Setting `style:display="false"` hides a slot while keeping its XML blocks intact.

Unlike OOXML, ODF `fo:margin-top` and `fo:margin-bottom` run from the physical paper edge to the outer edge of the header or footer box, so rendered headers/footers shrink the inner body height.

## Viewer checklist

- Start from the opening block style's master page or fall back to `Standard`.
- Advance through `style:next-style-name` on page breaks unless a style switches `style:master-page-name`.
- Subtract header/footer height from available body height when positioning paragraphs.
