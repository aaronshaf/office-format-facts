---
id: "odf/draw-shapes-tables"
title: "ODF draw transforms, custom shapes, groups, and presentation tables"
format: "ODF 1.4 Presentation"
elements: ["draw:transform","draw:custom-shape","draw:enhanced-geometry","draw:equation","draw:rect","draw:ellipse","draw:polygon","draw:polyline","draw:path","draw:g","draw:frame","draw:layer-set","draw:layer"]
facts: ["odf.draw.transformList","odf.draw.customShape","odf.draw.group","odf.draw.frameTable","odf.draw.enhancedGeometry","odf.draw.primitiveShapes","odf.draw.transformOrderAndMatrix","odf.draw.textAreaBoxProps","odf.draw.shadowProps","odf.draw.layersAndZIndex","odf.shapesTables.viewer"]
tests: ["corpus/odp/p03-shapes-group-table.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF drawing transforms, custom shapes, and slide tables

**What a viewer does with it:** evaluate `draw:transform` left-to-right (CCW radians), recurse into `<draw:g>` groups, resolve `draw:custom-shape` enhanced geometry and primitive shapes, honor `draw:layer-set` visibility and `@draw:z-index`, and read `draw:frame/table:table` slide grids.

## Transforms, custom geometry, and primitive shapes

`draw:transform` applies `matrix(a b c d e f)`, `translate(tx [ty])`, `scale(sx [sy])`, `rotate(rad)` (counter-clockwise radians), `skewX(rad)`, and `skewY(rad)` **left-to-right** to shape-local points (reverse of SVG right-to-left point multiplication: `rotate(r) translate(tx ty)` rotates `[0..w, 0..h]` around `(0,0)` first, then shifts to `(tx, ty)`). `translate` `tx/ty` and `matrix` `e/f` carry explicit length units (`cm`, `mm`, `in`, `pt`), and producers omit `svg:x`/`svg:y` when `draw:transform` supplies translation. A horizontal flip is equivalent to negating the rotation sign: LibreOffice Impress 24.2 imports OOXML `a:xfrm/@flipH` as `draw:mirror-horizontal` (not `scale(-1 1)` in the list) and `@rot` (CW 60000ths) as `rotate(-θ)`, and Draw rewrites `rotate(θ) scale(-1 1)` to `rotate(-θ)` plus an adjusted translate.

- **`<draw:custom-shape>`:** embeds `<draw:enhanced-geometry>` (`@draw:type`, `@svg:viewBox` e.g. `"0 0 21600 21600"` scaled to `svg:width`/`svg:height`, `@draw:modifiers` `$0`/`$1`..., `@draw:text-areas`, path commands `M L C Q A B G W V T U X Y Z N F S`) plus child `<draw:equation>` (`@draw:name="f0"`, `@draw:formula` using `width`, `height`, `logwidth`, `logheight`, referenced as `?f0`) and inline `<text:p>` labels.
- **Primitive shapes:** `draw:rect` (`svg:x`/`y`/`width`/`height`, `@draw:corner-radius`), `draw:ellipse`/`draw:circle` (`@draw:kind="full|section|cut|arc"`, `@draw:start-angle`/`@draw:end-angle`), `draw:polygon` (closed) and `draw:polyline` (open, integer `@draw:points` mapped through `@svg:viewBox`), `draw:line` (`@svg:x1`/`y1`/`x2`/`y2`), and `draw:path` (`@svg:d` in `@svg:viewBox`).

## Text boxes, shadows, layers, groups, and slide tables

`style:graphic-properties` sets text-box insets (`fo:padding`, `fo:padding-top`/`bottom`/`left`/`right`), `@draw:textarea-vertical-align` (`top`, `middle`, `bottom`, `justify`), `@draw:textarea-horizontal-align` (`left`, `center`, `right`, `justify`), `@fo:wrap-option` (`wrap` | `no-wrap`), `@draw:auto-grow-height`/`width`, and shadows (`@draw:shadow` `visible`|`hidden`, signed `@draw:shadow-offset-x`/`y`, `#RRGGBB` `@draw:shadow-color`, `0%..100%` `@draw:shadow-opacity`, plus LibreOffice `loext:shadow-blur`).

`<draw:g>` groups nested frames and shapes in paint order using page-relative `svg:x`/`svg:y` (unless `draw:transform` overrides). `draw:layer-set`/`draw:layer` defines named layers (`layout`, `background`, `backgroundobjects`, `controls`, `measurelines`) whose `@draw:display` (`always`, `screen`, `printer`, `none`) filters visibility, while shapes render in ascending non-negative `@draw:z-index` order (document order breaks ties). Slide tables embed `<table:table>` inside sized `<draw:frame>` containers.

## Viewer checklist

- Invert angle sign when bridging ODF CCW radians and OOXML CW 60 000ths degrees, and apply `draw:transform` left-to-right.
- Sort paint order by ascending `@draw:z-index` (document order on ties) and hide layers with `@draw:display="none"` (or `"printer"` on screen).
- Recurse into `<draw:g>` groups, evaluate `draw:enhanced-geometry` equations/paths, and render `<draw:frame>/<table:table>` cells.
