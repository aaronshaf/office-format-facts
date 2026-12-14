---
id: "style/resolution"
title: "Style resolution and toggles"
format: "OOXML + ODF"
facts: ["style.ooxml.order","style.ooxml.toggle","style.ooxml.basedOn.cycle","style.odf.order","style.odf.percent"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# Style resolution

**Goal:** compute the effective character and paragraph properties at each text position before line layout.

## OOXML precedence

Run properties accumulate from document defaults, paragraph style chain, character style chain (`w:rStyle`), then direct `w:rPr` on the run. Direct values override inherited ones for non-toggle properties.

Bold and italic are toggles across style layers: if both paragraph and character styles turn bold on, the effective weight can flip off. Direct `w:b` on the run sets an absolute on or off instead.

Walk `w:basedOn` chains with cycle detection; a loop should not blow the stack.

## ODF precedence

Styles form a tree via `style:parent-style-name`. Resolution walks from the default style down to the style named on the element. There is no toggle mechanism; imported documents carry absolute values on automatic styles.

Percentage font sizes need the parent computed size before use.

## Viewer checklist

- Resolve paragraph context before runs inside it.
- Implement toggle rules only for the enumerated toggle properties.
- Cache resolved styles per `(style-id, document epoch)` when profiles are large.