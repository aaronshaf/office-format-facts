---
id: "odf/foreign-fallback"
title: "ODF foreign elements, office:process-content, and draw:frame fallback order"
format: "ODF 1.4 Foreign Extensions"
elements: ["office:process-content","draw:frame","draw:object","draw:object-ole","draw:image","meta:user-defined","office:annotation","office:annotation-end"]
facts: ["odf.foreign.strip","odf.foreign.processContent","odf.frame.fallbackOrder","odf.foreign.attrs","odf.foreign.meta","odf.foreign.conformanceClasses","odf.foreign.processContentDefaults","odf.foreign.libreOfficeNamespaces","odf.frame.representationCascade","odf.foreign.annotationIsolation","odf.foreign.unknownPreservationAndDrop","odf.foreign.viewer","odf.foreign.unknownAttrValues"]
tests: ["corpus/odt/t28-mc-alternate-content.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF foreign elements and frame fallbacks

**What a viewer does with it:** strip foreign attributes, unwrap foreign elements inside character-data descendants of `text:p`/`text:h`/`text:ruby-base` per ODF 1.3/1.4 structural rules while dropping non-text foreign subtrees, fall back or ignore unrecognized values on standardized ODF attributes, isolate `office:annotation` comments, and pick strictly the first supported child inside `draw:frame`.

## Conformance classes, structural unwrapping, and foreign attributes

ODF 1.3/1.4 separates strict **Conforming** documents (forbidding foreign elements/attributes outside `office:meta` and RDF metadata) from **Extended Conforming** documents, which permit vendor extensions anywhere provided applying §3.17 foreign stripping and unwrapping yields schema-valid ODF. Both strict and extended consumers must load Extended Conforming documents gracefully.

Legacy ODF 1.2 boolean `office:process-content` was **removed in ODF 1.3/1.4** in favor of structural §3.17 unwrapping:

- **Unwrap in text flow:** foreign element start/end tags unwrap (preserving child content inline) whenever the foreign element appears inside `text:p`, `text:h`, or `text:ruby-base` and every intermediate ancestor down to the foreign element's parent permits `#PCDATA` character data in the ODF schema. This explains why LibreOffice 24.2 Writer retains child `text:p` even when an explicit legacy `office:process-content="false"` attribute appears. (Clean-room read-only viewers drop legacy `office:process-content="false"` subtrees while round-trip editors may retain untouched extension blocks.)
- **Drop outside text flow:** foreign element subtrees inside `office:styles`, `office:automatic-styles`, `office:master-styles`, `style:*-properties`, `office:meta`, `table:table`, and `draw:page` are skipped without halting or copying tag markup into prose.
- **Attributes & unknown ODF attribute values:** foreign attributes outside ODF namespaces are ignored silently while keeping the host ODF element active. When a standardized ODF attribute holds an unrecognized non-ODF token, substitute its schema-specified default value if one exists, or ignore the attribute completely if no default is defined.

Metadata extensions belong in `office:meta` as custom namespaced elements or typed `meta:user-defined` entries. `office:annotation` (optionally paired with `office:annotation-end/@office:name` inside `text:p`, `text:h`, or `table:table-cell`) must keep `dc:creator`, `dc:date`, `loext:resolved`, and comment paragraphs isolated from the host paragraph's inline text.

LibreOffice Extended ODF documents commonly emit `loext` (`urn:org:documentfoundation:names:experimental:office:xmlns:loext:1.0`, e.g., `loext:content-control`, `loext:shadow-blur`, `loext:glow`, `loext:softedge-radius`, `loext:qr-code`, `loext:resolved`), `calcext` (`urn:org:documentfoundation:names:experimental:calc:xmlns:calcext:1.0`, e.g., `calcext:conditional-formats`, `calcext:data-bar`, `calcext:color-scale`, `calcext:icon-set`, `calcext:value-type`), and `drawooo` (`http://openoffice.org/2010/draw`, e.g., `drawooo:enhanced-path`, `drawooo:sub-view-size`).

## Frame representation cascade

Inside `<draw:frame>`, producers emit competing representation children (`draw:text-box`, `draw:object`, `draw:object-ole`, `draw:image`, `table:table`, `draw:plugin`, `draw:applet`, `draw:floating-frame`) in preference order—such as `draw:object` -> `draw:object-ole` -> SVG `draw:image` -> raster `draw:image`. Viewers render strictly the first representation child whose element and target media format they support. Non-competing companions (`svg:title`, `svg:desc`, `draw:image-map`, `draw:glue-point`, `draw:contour-polygon`, `draw:contour-path`) attach metadata or clipping to that chosen representation.

## Viewer checklist

- Unwrap foreign element wrappers inside schema `#PCDATA` descendants of `text:p`, `text:h`, and `text:ruby-base`, and drop non-text foreign subtrees (plus legacy `office:process-content="false"` blocks in clean-room readers).
- Ignore foreign attributes, and substitute schema defaults (or ignore when none exist) for unrecognized values on standardized ODF attributes.
- Pick strictly the first supported representation child inside `draw:frame` and isolate `office:annotation` text from body prose.
