---
id: "odf/columns-bidi-sections"
title: "ODF columns, writing modes, outline levels, and sections"
format: "OpenDocument Text"
elements: ["style:columns","style:writing-mode","text:h","text:section","text:table-of-content"]
facts: ["odf.columns","odf.writingMode","odf.language","odf.heading.outline","odf.text.section","odf.toc","odf.columnsBidi.viewer"]
tests: ["corpus/odt/t24-columns-bidi-sdt.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF columns, writing modes, and sections

**What a viewer does with it:** resolve `style:columns` on page or section styles, apply `style:writing-mode`, read 1-based outline headings (`text:h`), and traverse `text:section` and `text:table-of-content` containers safely.

## Columns and writing modes

`style:columns` declares column count (`fo:column-count`), uniform `fo:column-gap`, optional `style:column-sep`, or weighted `style:column` elements (`style:rel-width`) inside either page-layout or section styles. `style:writing-mode` switches inline and block progression (`lr-tb`, `rl-tb`, `tb-rl`, `tb-lr`, `page`), while `fo:language` / `fo:country` / `fo:script` (and `-asian`/`-complex` siblings) tag language metadata.

## Headings, sections, and TOC

Unlike OOXML's 0-based `w:outlineLvl`, ODF `text:h/@text:outline-level` is 1-based (`1..9+`). `text:section` wraps block regions with optional column styles and `text:display` visibility flags, and `text:table-of-content/text:index-body` stores cached formatted TOC lines directly usable by viewers.

## Viewer checklist

- Traverse inside `text:section` and `text:index-body` when extracting document paragraphs.
- Respect `text:section/@text:display="none"` when rendering conditional regions.
- Map `style:writing-mode="rl-tb"` to right-to-left paragraph progression.
