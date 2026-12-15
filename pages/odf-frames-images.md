---
id: "odf/frames-images"
title: "ODF frames, anchoring, and images"
format: "OpenDocument Text"
elements: ["draw:frame","draw:image","svg:title","svg:desc"]
facts: ["odf.draw.frame","odf.draw.image","odf.draw.fallback","odf.draw.anchorType","odf.draw.wrap","odf.draw.altText","odf.draw.clip","odf.draw.viewer","odf.draw.anchorPageAndCoords","odf.draw.wrapContourAndThreshold","odf.draw.textBoxAndChaining","odf.draw.imageMimeAndLink","odf.draw.wrapDefaultAndAnchorMapping","odf.draw.headerFooterAnchorFlowHeight"]
tests: ["corpus/odt/t19-inline-image-drawing.odt"]
written_from: "facts only (no spec text in writer context)"
---

# ODF frames, anchoring, and images

**What a viewer does with it:** size `draw:frame` boxes, pick the first decodable `draw:image` or `draw:object` fallback, anchor inline or floating coordinates, resolve all wrap modes and contour silhouettes, and keep accessible descriptions out of prose extraction.

## Frames, images, and text boxes

`draw:frame` carries `svg:width`, `svg:height`, `svg:x`, `svg:y`, `text:anchor-type`, `text:anchor-page-number`, `draw:style-name`, `draw:name`, `draw:z-index`, and `xml:id`. Children include `draw:image`, `draw:text-box`, `draw:object`, `draw:object-ole`, `draw:contour-polygon`, `draw:contour-path`, `draw:image-map`, `svg:title`, and `svg:desc`. Multiple ordered `draw:image` or `draw:object` children act as fallbacks—render the first child whose format decodes (`draw:mime-type` hints format before decoding; `draw:filter-name` gives an optional import filter).

Each `draw:image` loads via `xlink:href` (`xlink:type="simple"`, `xlink:show="embed"`, `xlink:actuate="onLoad"`, commonly `Pictures/image1.png`) or embedded base64 `office:binary-data` (and may contain overlay `text:p`, `text:list`, or `table:table` children). `draw:text-box` embeds `text:p`, `text:h`, `text:list`, `table:table`, `text:section`, and nested `draw:frame` bounded by `fo:min-width`, `fo:max-width`, `fo:min-height`, and `fo:max-height`, chaining overflowing text to another box via `draw:chain-next-name`. `svg:title` (short label) and `svg:desc` (detailed alt text) stay outside body text flow.

## Anchoring, wrapping, and clipping

`text:anchor-type` selects `as-char` (inline in text flow), `char`, `paragraph`, `page` (targeting `text:anchor-page-number`), or `frame`. Inside headers, footers, and paragraph lines, only `as-char` frames contribute to line-box and header/footer flow height; `char`, `paragraph`, `page`, and `frame` anchors float without expanding header height into the body margin. In text flow, `svg:x` is active when `style:horizontal-pos` is `from-left` or `from-inside`, and `svg:y` is active when `style:vertical-pos` is `from-top`, evaluated relative to `style:horizontal-rel` / `style:vertical-rel` bases (`page`, `page-content`, `paragraph`, `paragraph-content`, `char`, `line`, `baseline`, `frame`).

On `style:graphic-properties`, `style:wrap` defaults to `parallel` and chooses `none` (top-and-bottom), `left`/`right`/`parallel`/`dynamic`/`biggest` (square wrap), or `run-through` (overlapping text, behind text when `style:run-through="background"`), while `text:anchor-type="as-char"` stays inline regardless of `style:wrap`. Enabling `style:wrap-contour` wraps around `draw:contour-polygon` or `draw:contour-path` (`style:wrap-contour-mode`: `outside` or `full`), while `style:wrap-dynamic-threshold` sets minimum margin clearance for `dynamic` wrap. `fo:clip` accepts `'auto'` or `'rect(<top> <right> <bottom> <left>)'` in non-percent edge length insets (`em` and `px` disallowed).

## Viewer checklist

- Exclude `svg:title` and `svg:desc` text during body prose extraction.
- Pick the first decodable child inside fallback `draw:frame` containers (consulting `draw:mime-type`).
- Handle `as-char` inline and resolve all seven `style:wrap` modes (including `biggest`) plus `fo:clip` insets for floating frames.
