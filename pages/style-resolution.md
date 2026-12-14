---
id: "style/resolution"
title: "Style resolution and toggles"
format: "OOXML + ODF"
facts: ["style.ooxml.order","style.ooxml.toggle","style.ooxml.basedOn.cycle","style.odf.order","style.odf.percent","style.ooxml.docDefaults","style.ooxml.latentStyles","style.ooxml.linkedStyles","style.ooxml.uiAndNextMetadata","style.odf.defaultStyle","style.odf.autoVsCommon","style.odf.familyScoping"]
written_from: "facts only (no spec text in writer context)"
---

# Style resolution

**Goal:** compute the effective character and paragraph properties at each text position before line layout.

## OOXML precedence and defaults

Base formatting starts in `w:styles/w:docDefaults`: `w:pPrDefault/w:pPr` supplies fallback paragraph settings and `w:rPrDefault/w:rPr` supplies fallback run settings before any named style runs (falling back to 10 pt and zero paragraph spacing when absent).

Run properties then accumulate from the paragraph style chain (`w:basedOn`), character style chain (`w:rStyle`), and direct `w:rPr` on the run. Direct values override inherited ones for non-toggle properties.

Bold and italic are toggles across style layers: if both paragraph and character styles turn bold on, the effective weight can flip off. Direct `w:b` on the run sets an absolute on or off instead.

Walk `w:basedOn` chains with cycle detection; a loop should not blow the stack.

### Linked styles and editor metadata

`w:link/@w:val` symmetrically pairs a paragraph style with a character style for Word's gallery UI. Viewers evaluate only the style ID referenced by `w:pStyle` or `w:rStyle` on the element without merging the linked partner automatically.

Gallery metadata such as `w:latentStyles`/`w:lsdException`, `w:next`, `w:semiHidden`, `w:unhideWhenUsed`, `w:uiPriority`, and `w:qFormat` govern editing pickers and Enter-key chaining; static layout skips them.

## ODF precedence and scoping

ODF styles cascade from the per-family `<style:default-style style:family="...">` in `office:styles`, down the `style:parent-style-name` tree, to the style referenced on the element. There is no toggle mechanism; imported documents carry absolute values on automatic styles.

Percentage font sizes need the parent computed size before use.

### Style pools and family namespaces

Named common styles live in `styles.xml` under `office:styles` and serve all streams. Automatic styles live in separate `office:automatic-styles` pools inside `content.xml` (for body nodes) and `styles.xml` (for master headers and footers), typically inheriting from `office:styles` via `style:parent-style-name`.

Key style lookup by `(stream_scope, style:family, style:name)` so identically named styles across families (`paragraph`, `text`, `table-cell`, `graphic`, etc.) or across `content.xml` and `styles.xml` never collide.

## Viewer checklist

- Seed every cascade with `w:docDefaults` (`OOXML`) or the matching `style:default-style` (`ODF`).
- Implement toggle rules only for the enumerated toggle properties, and ignore `w:link` / `w:latentStyles` / `w:semiHidden` during rendering.
- Scope `office:automatic-styles` per XML stream and lookup ODF styles by `(stream, style:family, style:name)`.
- Cache resolved styles per `(style-id, document epoch)` when profiles are large.