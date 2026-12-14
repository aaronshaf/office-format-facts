---
id: "odf/foreign-fallback"
title: "ODF foreign elements, office:process-content, and draw:frame fallback order"
format: "ODF 1.4 Foreign Extensions"
elements: ["office:process-content","draw:frame","draw:object","draw:image","meta:user-defined"]
facts: ["odf.foreign.strip","odf.foreign.processContent","odf.frame.fallbackOrder","odf.foreign.attrs","odf.foreign.meta","odf.foreign.viewer"]
tests: ["corpus/odt/t28-mc-alternate-content.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF foreign elements and frame fallbacks

**What a viewer does with it:** unwrap unknown extension tags according to `office:process-content`, silently ignore unknown attributes, and select strictly the first understood representation child inside `draw:frame`.

## Foreign elements (`office:process-content`)

Foreign non-ODF tags unwrap recursively into parent text flow when `office:process-content="true"` (or omitted inside text elements), while explicit `office:process-content="false"` signals consumers to drop the subtree cleanly. LibreOffice 24.2 Writer imports nested `<text:p>` even when `office:process-content="false"` is set.

## Frame representations

Inside `<draw:frame>`, children list alternative encodings (for instance rich `draw:object` before fallback `draw:image`) ordered from highest fidelity to simplest fallback.

- Pick strictly the first supported representation index inside `draw:frame`.
- Unwrap `office:process-content="true"` foreign containers cleanly.
- Ignore unrecognized attributes without breaking style inheritance.
