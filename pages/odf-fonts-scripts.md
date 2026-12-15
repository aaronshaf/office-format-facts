---
id: "odf/fonts-scripts"
title: "ODF font declarations and script slots"
format: "OpenDocument Text"
elements: ["office:font-face-decls","style:font-face","style:text-properties"]
facts: ["odf.fontFaceDecls","odf.font.latin","odf.font.asian","odf.font.complex","odf.font.genericFallback","odf.font.charsetQuote","odf.font.descriptors","odf.font.metricsAndSpacing","odf.font.loEmbeddedPackaging","odf.font.calcImpressDefaults","odf.fonts.viewer","odf.font.scriptTriplets","odf.font.localeTriplets","odf.font.embeddedSrc","odf.font.embeddedUriLocalOnly","odf.font.scriptClassification","odf.font.adornmentsAndCharset"]
tests: ["corpus/odt/t23-fonts-scripts.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF font declarations and script slots

**What a viewer does with it:** index `office:font-face-decls/style:font-face` (including embedded font sources), classify characters into Latin, Asian, or complex scripts, resolve matching font/size/weight/style/locale triplets, and fall back via generic families and pitch when local faces are missing.

## Font declarations, adornments, and embedded sources

`office:font-face-decls` lists `style:font-face` entries keyed by `style:name`. Each entry defines `svg:font-family` (multi-word names often wrap in single quotes such as `'Liberation Serif'`; strip outer single quotes when matching system fonts), optional `style:font-adornments` (sub-family variant hint such as `Regular` or `Bold`), `style:font-family-generic` (`roman` → `serif`, `swiss` → `sans-serif`, `modern` → `monospace`, `script` → `cursive`, `decorative` → `fantasy`, plus `system`), `style:font-pitch` (`fixed` or `variable`), and `style:font-charset` (`x-symbol` flags legacy non-Unicode symbol glyph tables, while standard fonts use Unicode XML encoding names).

Embedded fonts add a `svg:font-face-src` child holding `svg:font-face-name/@svg:name` or `svg:font-face-uri/@xlink:href` pointing to a relative local `Fonts/` package binary stream (such as `Fonts/Foo.ttf` or `./Fonts/Foo.ttf`) with optional `svg:font-face-format/@svg:string`; viewers must reject remote or host schemes (`http:`, `https:`, `file:`, `//`, or `..` traversal) for security and privacy. Optional CSS2/SVG descriptors on `style:font-face` (`svg:font-weight`, `svg:font-style`, `svg:font-variant`, `svg:font-stretch`, `svg:panose-1`, `svg:unicode-range`, `svg:units-per-em`, `svg:ascent`, `svg:descent`) assist viewer matching and metric estimation. LibreOffice packages unobfuscated TrueType/OpenType files under `Fonts/` in `META-INF/manifest.xml` (`application/x-font-ttf` or `font/otf`) and annotates multiple `svg:font-face-uri` children with `loext:font-style` and `loext:font-weight` to distinguish Regular, Bold, Italic, and BoldItalic binaries.

Both `styles.xml` and `content.xml` may carry their own `office:font-face-decls` tables; Calc cells inherit base font metrics from `style:default-style[@style:family='table-cell']`, whereas Impress shapes inherit from `'graphic'` or `'presentation'` default styles.

## Spacing, kerning, and relative font sizing

`style:text-properties` also controls inter-character advance via `fo:letter-spacing` (`normal` or signed length), boolean pairwise kerning via `style:letter-kerning` (unlike OOXML's half-point size threshold on `w:kern`), relative parent-style size deltas via `style:font-size-rel` (with `-asian` and `-complex` counterparts), `fo:font-variant` (`normal` or `small-caps`), and `fo:text-transform` (`none`, `lowercase`, `uppercase`, or `capitalize`).

## Script triplets and classification

`style:text-properties` splits typeface, metrics, and locale properties into three parallel script buckets:

- **Latin:** `style:font-name` / `fo:font-family`, `fo:font-size`, `fo:font-weight`, `fo:font-style`, `fo:language`, `fo:country`, `fo:script`, and `style:rfc-language-tag`.
- **East Asian:** `style:font-name-asian` / `style:font-family-asian`, `style:font-size-asian`, `style:font-weight-asian`, `style:font-style-asian`, `style:language-asian`, `style:country-asian`, `style:script-asian`, and `style:rfc-language-tag-asian`.
- **Complex / RTL:** `style:font-name-complex` / `style:font-family-complex`, `style:font-size-complex`, `style:font-weight-complex`, `style:font-style-complex`, `style:language-complex`, `style:country-complex`, `style:script-complex`, and `style:rfc-language-tag-complex`.

`style:font-name*` resolves through `office:font-face-decls`, whereas `fo:font-family` / `style:font-family-*` specifies the family directly when the named declaration is absent. `style:rfc-language-tag*` supplies full BCP 47 identifiers beyond language/script/country triplets. `style:script-type` (`latin`, `asian`, `complex`, `ignore`) guides classification: ODF Table 23 maps strong Unicode blocks into `latin`, `asian`, or `complex` while weak punctuation uses consumer context, and `ignore` is valid only inside `style:default-style` to collapse all scripts to a single slot.

## Viewer checklist

- Index `office:font-face-decls` by `style:name` before resolving `style:text-properties`, stripping outer single quotes around `svg:font-family`.
- Resolve Latin, Asian, and complex font, size, weight, style, and locale triplets per character script.
- Consult `style:font-family-generic` and `style:font-pitch` when primary system or embedded font lookup fails.
