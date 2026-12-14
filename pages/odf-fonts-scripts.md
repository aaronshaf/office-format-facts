---
id: "odf/fonts-scripts"
title: "ODF font declarations and script slots"
format: "OpenDocument Text"
elements: ["office:font-face-decls","style:font-face","style:text-properties"]
facts: ["odf.fontFaceDecls","odf.font.latin","odf.font.asian","odf.font.complex","odf.font.genericFallback","odf.font.charsetQuote","odf.fonts.viewer"]
tests: ["corpus/odt/t23-fonts-scripts.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF font declarations and script slots

**What a viewer does with it:** build a lookup table from `office:font-face-decls/style:font-face`, match script-specific Latin, East Asian, and complex font slots, and map generic family keywords when local fonts are absent.

## Declarations and lookups

`office:font-face-decls` lists `style:font-face` entries keyed by `style:name`, carrying `svg:font-family`, optional `style:font-family-generic` (`roman`, `swiss`, `modern`, `decorative`, `script`, `system`), and `style:font-pitch` (`fixed` or `variable`). Family strings often wrap multi-word names in single quotes such as `'Liberation Serif'`.

## Three script families

Text properties reference named declarations or direct families separately per script: `style:font-name` / `fo:font-family` for Latin text, `style:font-name-asian` / `style:font-family-asian` for East Asian runs, and `style:font-name-complex` / `style:font-family-complex` for complex/RTL scripts.

## Viewer checklist

- Parse `office:font-face-decls` first and strip surrounding single quotes from family names.
- Resolve separate Latin, Asian, and complex font properties by character script.
- Fall back via `style:font-family-generic` and `style:font-pitch` if the named font is uninstalled.
