---
id: "odf/math"
title: "ODF embedded MathML formula subdocuments, fractions, and scripts"
format: "ODF 1.4 Math / MathML"
elements: ["draw:object","math","mi","mn","mo","mtext","mspace","mrow","mfrac","msqrt","mroot","msub","msup","msubsup","munder","mover","munderover","mtable","mtr","mtd","mfenced","semantics","annotation"]
facts: ["odf.math.subdocument","odf.math.mfrac","odf.math.scripts","odf.math.fenced","odf.math.tokens","odf.math.rootsAndRows","odf.math.underOverAndPrescripts","odf.math.mtable","odf.math.stretchyFenceEncoding","odf.math.semanticsAndManifest","odf.math.viewer"]
tests: ["corpus/odt/t27-math-equation.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF embedded MathML formulas

**What a viewer does with it:** resolve `draw:object` subdocuments typed `application/vnd.oasis.opendocument.formula` in `META-INF/manifest.xml`, parse the MathML `<math>` element tree (`http://www.w3.org/1998/Math/MathML`), preserve `display="block"` on standalone equations, and keep math tokens separate from body prose.

## Subdocument packaging and annotations

Inline equations sit inside `draw:frame` (`@text:anchor-type="as-char"`) with `draw:object/@xlink:href="./Object N"` and a fallback `draw:image`. `META-INF/manifest.xml` must register `Object N/` with media-type `application/vnd.oasis.opendocument.formula`, and `Object N/content.xml` has root `<math display="inline|block">`. That root wraps `<semantics>`, pairing the presentation MathML tree (first child) with `<annotation encoding="StarMath 5.0">` containing LibreOffice Math source text. On LibreOffice 24.2 Writer/Math round-trip the StarMath annotation is re-parsed and regenerates the MathML tree, so a conflicting presentation tree is overwritten.

## Tokens, layout schemata, scripts, matrices, and fences

- **Token leaves:** `<mi>` (identifiers: single-character italic by default, multi-character upright unless `@mathvariant` overrides), `<mn>` (upright numbers), `<mo>` (operators/relations/fences governed by operator-dictionary spacing and `@stretchy`, `@fence`, `@symmetric`, `@lspace`, `@rspace`), `<mtext>` (inline prose, corresponding to OMML `m:r` + `m:nor`), and `<mspace>` (blank spacer with `@width`, `@height`, `@depth`).
- **Grouping, fractions, and roots:** `<mrow>` groups expressions horizontally and scopes stretchy `<mo>` fences; `<mfrac>` takes strictly two children `(numerator, denominator)` using `@linethickness="0"` for barless binomials; `<msqrt>` takes an implicit `mrow` radicand (mapping to OMML `m:rad` with `m:degHide`), whereas `<mroot>` takes two children in `(base, index)` order (reversed relative to OMML `m:rad` `[m:deg, m:e]`); `<mstyle>` (`@displaystyle`, `@scriptlevel`), `<mpadded>`, and `<mphantom>` adjust box metrics and spacing.
- **Scripts & limits:** `<msub>`, `<msup>`, `<msubsup>` match OMML base/sub/sup slots; `<munder>` (`@accentunder`), `<mover>` (`@accent="true"` preserves full accent size), and `<munderover>` (3 children: base, underscript, overscript) format stacked limits and accents; `<mmultiscripts>` encodes pre-scripts as `(base, post-pairs*, <mprescripts/>, pre-pairs*)` with `<none/>` placeholders (mapping to OMML `m:sPre`).
- **Matrices (`<mtable>`):** `<mtr>` and `<mlabeledtr>` rows contain `<mtd>` cells aligned via `@columnalign` (`left | center | right`, space-separated on `mtable` or single token on `mtr`/`mtd`) and `@rowalign` (`top | bottom | center | baseline | axis`) with `@columnspan`/`@rowspan`.
- **Fences:** readers should support both legacy MathML 2 `<mfenced>` (`@open="("`, `@close=")"`, `@separators=","` defaults) and MathML 3 / LibreOffice `<mrow><mo fence="true" stretchy="true">...</mo>...</mrow>` fences, which allow asymmetric or one-sided delimiters.

## Viewer checklist

- Register and check the `Object N/` folder media-type (`application/vnd.oasis.opendocument.formula`) in `META-INF/manifest.xml`.
- Parse structural MathML elements (`mi`, `mn`, `mo`, `mtext`, `mfrac`, `msqrt`, `mroot`, `mtable`, `mmultiscripts`) rather than trusting StarMath annotation strings alone.
- Preserve `display="block"` on standalone equation paragraphs and keep formula frames separate from `<text:p>` body text runs.
