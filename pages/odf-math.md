---
id: "odf/math"
title: "ODF embedded MathML formula subdocuments, fractions, and scripts"
format: "ODF 1.4 Math / MathML"
elements: ["draw:object","math","mfrac","msup","mrow"]
facts: ["odf.math.subdocument","odf.math.mfrac","odf.math.scripts","odf.math.fenced","odf.math.viewer"]
tests: ["corpus/odt/t27-math-equation.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF embedded MathML formulas

**What a viewer does with it:** resolve `draw:object` subdocuments typed `application/vnd.oasis.opendocument.formula` in `META-INF/manifest.xml`, parse the inner MathML `<math>` element tree, and keep math tokens isolated from plain body paragraph text.

## Subdocument packaging

Writer packages equations inside sibling `Object N/content.xml` streams using a folder entry with the formula media-type in `META-INF/manifest.xml`. Without that folder entry, consumers treat the frame as generic OLE data.

## Fractions, scripts, and annotations

MathML `<mfrac>`, `<msup>`, `<msub>`, and `<msubsup>` preserve structural expression trees, often accompanied by a `<semantics>` / `<annotation encoding="StarMath 5.0">` element.

- Declare the `Object N/` folder media-type in `META-INF/manifest.xml`.
- Parse structural MathML tokens (`mi`, `mn`, `mo`, `mfrac`) cleanly.
- Render formula frames separately from body `<text:p>` text runs.
