---
id: "odf/page-layout"
title: "ODF master pages, page layouts, and headers/footers"
format: "OpenDocument Text"
elements: ["style:page-layout","style:page-layout-properties","style:master-page","style:header","style:footer","style:header-first"]
facts: ["odf.page-layout","odf.style.nameNcNameDisplayEquivalence","odf.page.defaultLayoutNoInherit","odf.page.layoutPropertiesSiblingMerge","odf.page.geometry","odf.master-page","odf.master-page.apply","odf.header-footer","odf.header-footer.display","odf.page.margin-model","odf.page.viewer","odf.page.usageModes","odf.header-footer.sizingProperties","odf.page.masterBreakAndNumberReset","odf.page.footnoteAreaAndSep","odf.page.masterPageNameEmptyAndNextStyle","odf.page.adjacentBreakCollapse","odf.page.headerFooterDynamicSpacing"]
tests: ["corpus/odt/t13-page-layout-landscape.odt","corpus/odt/t14-headers-footers-titlepg.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF master pages and page layouts

**What a viewer does with it:** walk `style:master-page` chains, apply `style:page-layout` geometry and parity usage modes, carve header/footer boxes out of top/bottom page margins, and lay out the footnote region and separator.

## Page layouts, geometry, and footnote area

`style:page-layout` lives under `office:automatic-styles` (typically in `styles.xml`; fallback `style:default-page-layout` lives in `office:styles` but does **not** inherit into named layouts), carrying `style:name`, `style:page-usage` (`all` default, `left`, `right`, `mirrored`), `style:page-layout-properties`, `style:header-style`, and `style:footer-style`. Multiple sibling `style:page-layout-properties` on one layout merge with later attributes winning. `style:name` NCName escapes (`_20_` → space, `_5f_` → `_`, etc.), the decoded name, and `style:display-name` resolve to the same style. `mirrored` swaps inner and outer horizontal margins across even/odd pages, whereas `left` and `right` restrict parity and ignore opposite-side headers and footers.

`style:page-layout-properties` supplies `fo:page-width`, `fo:page-height`, `style:print-orientation` (`portrait` or `landscape`), four `fo:margin-*` margins, `style:num-format`, `style:num-letter-sync`, `style:first-page-number`, `style:writing-mode`, and `style:footnote-max-height` (`0cm` removes the cap). Optional child `style:footnote-sep` configures `style:width`, `style:rel-width` (percent), `style:color`, `style:line-style`, `style:adjustment` (`left` default, `center`, `right`), `style:distance-before-sep`, and `style:distance-after-sep`.

## Master pages, transitions, and headers/footers

`style:master-page` inside `office:master-styles` pairs `style:name` with `style:page-layout-name` and optional `style:next-style-name` (chaining follow-on masters such as chapter-opening → left/right mirrored loops). Placing a non-empty `style:master-page-name` on a paragraph or table `style:style` (never on `text:section` or in `fo:`, and ignored inside tables) forces a page break even when naming the active master, whereas `style:master-page-name=""` cancels an inherited master without breaking. Adjacent `fo:break-after="page"` + `fo:break-before="page"` collapse into a single page break. `style:page-number` (`nonNegativeInteger` or `auto`) on `style:paragraph-properties` or `style:table-properties` resets page numbering at the switch.

Header and footer slots (`style:header`, `style:footer`, `style:header-left`, `style:footer-left`, and ODF 1.3+ `style:header-first`, `style:footer-first`) sit inside `style:master-page`, holding blocks (`text:p`, `table:table`) or 3-column zones (`style:region-left`, `style:region-center`, `style:region-right`); `style:display="false"` suppresses rendering while keeping XML content. `style:header-style` / `style:footer-style` contain `style:header-footer-properties` with fixed `svg:height` or expanding `fo:min-height`, `fo:margin*`, `fo:padding*`, `fo:border*`, and `style:dynamic-spacing` (when `true`, body offset is `margin-top + max(min-height, C) + max(0, gap - C)`, vs `margin-top + max(min-height, C) + gap` when `false`). `fo:margin-top` and `fo:margin-bottom` on `style:page-layout-properties` reach the **outer** edge of the header or footer region (not the body text edge); the body top origin sits below `margin-top + max(min-height, content height) + spacing gap` when `style:dynamic-spacing="false"`.

## Viewer checklist

- Start from the initial block style's master page or fall back to `Standard`, following `style:next-style-name` unless overridden by `style:master-page-name`.
- Honor `style:page-usage` (`mirrored`, `left`, `right`) and `style:display="false"` when selecting margins and header/footer slots.
- Subtract header/footer box height and spacing from the body frame height.
