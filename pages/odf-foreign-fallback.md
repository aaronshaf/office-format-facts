---
id: "odf/foreign-fallback"
title: "ODF foreign elements, office:process-content, and draw:frame fallback order"
format: "ODF 1.4 Foreign Extensions"
elements: ["office:process-content","draw:frame","draw:object","draw:object-ole","draw:image","meta:user-defined","office:annotation","office:annotation-end"]
facts: ["odf.foreign.strip","odf.foreign.processContent","odf.frame.fallbackOrder","odf.foreign.attrs","odf.foreign.meta","odf.foreign.conformanceClasses","odf.foreign.processContentDefaults","odf.foreign.libreOfficeNamespaces","odf.frame.representationCascade","odf.foreign.annotationIsolation","odf.foreign.unknownPreservationAndDrop","odf.foreign.viewer"]
tests: ["corpus/odt/t28-mc-alternate-content.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF foreign elements and frame fallbacks

**What a viewer does with it:** unwrap unknown extension tags according to context-dependent `office:process-content` defaults, silently ignore unknown attributes, isolate `office:annotation` comments from body prose, and select strictly the first understood representation child inside `draw:frame`.

## Conformance modes, `office:process-content`, and vendor extensions

ODF 1.3/1.4 distinguishes strict **Conforming** documents (foreign markup restricted to `office:meta`/RDF) from **Extended Conforming** documents, which permit vendor extensions anywhere provided stripping foreign attributes and resolving `office:process-content` leaves valid ODF. When `office:process-content` is omitted, it defaults to `true` inside text-flow elements (`text:p`, `text:h`, `text:span`, `text:a`)—unwrapping nested text—and `false` inside metadata, styles, tables, and pages—dropping the entire subtree. LibreOffice 24.2 Writer imports nested `<text:p>` even when `office:process-content="false"` is set, and emits Extended features under `loext:`, `calcext:`, and `drawooo:`. Read-only viewers drop `process-content="false"` subtrees and keep `office:annotation` / `office:annotation-end` comments outside host paragraph text, whereas round-trip editors may retain untouched unknown blocks.

## Frame representation cascade

Inside `<draw:frame>`, competing representation children follow preference order (`draw:object` -> `draw:object-ole` -> SVG `draw:image` -> raster `draw:image`), while companion metadata tags (`svg:title`, `svg:desc`, `draw:image-map`, contours) decorate whichever single child is chosen.

## Viewer checklist

- Pick strictly the first supported representation index inside `draw:frame`.
- Apply text-flow (`true`) vs style/meta/table/page (`false`) defaults when `office:process-content` is omitted, and drop explicit `false` subtrees.
- Ignore unrecognized attributes and isolate `office:annotation` content from paragraph text.
