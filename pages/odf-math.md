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

**What a viewer does with it:** resolve `draw:object` subdocuments typed `application/vnd.oasis.opendocument.formula` in `META-INF/manifest.xml`, parse the inner MathML `<math>` element tree, and keep math tokens isolated from plain body paragraph text.

## Subdocument packaging and annotations

Writer packages equations inside sibling `Object N/content.xml` streams referenced by `draw:frame/draw:object/@xlink:href`, paired with a folder entry for `Object N/` carrying media-type `application/vnd.oasis.opendocument.formula` in `META-INF/manifest.xml`. Without that folder entry, consumers treat the frame as generic OLE data. `<math display="inline|block">` wraps `<semantics>` pairing the MathML tree with `<annotation encoding="StarMath 5.0">`.

## Tokens, layout schemata, scripts, matrices, and fences

- Token leaves separate identifiers (`<mi>`, single-char italic default), numbers (`<mn>`), operators/fences (`<mo>` with `@fence`/`@stretchy`), prose (`<mtext>`), and spacers (`<mspace>`).
- `<mrow>` groups subexpressions and scopes stretchy `<mo>` fences; `<mfrac>` takes `(numerator, denominator)`; `<msqrt>` and `<mroot>` encode roots, with `<mroot>` ordering children `(base, index)` (opposite OMML `m:rad`).
- `<msub>`, `<msup>`, `<msubsup>`, `<munder>`, `<mover>`, `<munderover>`, and `<mmultiscripts>` handle post-, under/over-, and pre-scripts; `<mtable>`/`<mtr>`/`<mtd>` lay out matrices with `@columnalign`/`@rowalign`.
- Viewers should support both legacy `<mfenced>` wrappers and MathML 3 / LibreOffice `<mrow><mo fence="true" stretchy="true">...</mo>...</mrow>` fence encoding.

## Viewer checklist

- Declare the `Object N/` folder media-type in `META-INF/manifest.xml`.
- Parse structural MathML tokens (`mi`, `mn`, `mo`, `mtext`, `mfrac`, `msqrt`, `mroot`, `mtable`) cleanly.
- Render formula frames separately from body `<text:p>` text runs.
