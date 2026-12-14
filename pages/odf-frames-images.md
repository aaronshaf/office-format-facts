---
id: "odf/frames-images"
title: "ODF frames, anchoring, and images"
format: "OpenDocument Text"
elements: ["draw:frame","draw:image","svg:title","svg:desc"]
facts: ["odf.draw.frame","odf.draw.image","odf.draw.fallback","odf.draw.anchorType","odf.draw.wrap","odf.draw.altText","odf.draw.clip","odf.draw.viewer"]
tests: ["corpus/odt/t19-inline-image-drawing.odt"]
license: "CC0-1.0"
written_from: "facts only (no spec text in writer context)"
---

# ODF frames, anchoring, and images

**What a viewer does with it:** size `draw:frame` from `svg:width` and `svg:height`, pick the first supported `draw:image` fallback, anchor inline or floating per `text:anchor-type`, and ignore description nodes during body text walks.

## Frames and fallback images

`draw:frame` carries explicit `svg:width`, `svg:height`, `text:anchor-type`, `draw:name`, `draw:style-name`, and `draw:z-index`. Inside `draw:frame`, producers list ordered `draw:image` or `draw:object` children; a viewer renders the first format it decodes.

Each `draw:image` reads either a ZIP package stream via `xlink:href` (commonly `Pictures/image1.png`) or an embedded base64 `office:binary-data` element (typical in flat `.fodt` documents). `svg:title` and `svg:desc` store accessible labels outside body text flow.

## Anchoring, wrap, and clipping

`text:anchor-type` selects `as-char` (inline in paragraph flow), `char`, `paragraph`, `page`, or `frame`. On `style:graphic-properties`, `style:wrap` chooses `none`, `left`, `right`, `parallel`, `dynamic`, or `run-through` (paired with `style:run-through`), while `fo:clip="rect(top right bottom left)"` trims edges by absolute lengths.

## Viewer checklist

- Exclude `svg:title` and `svg:desc` text when extracting paragraph prose.
- Choose the first supported `draw:image` child inside multi-child `draw:frame` containers.
- Treat `text:anchor-type="as-char"` inline and resolve `style:wrap` for floating frames.
