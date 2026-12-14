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

**What a viewer does with it:** evaluate `draw:transform` functions left-to-right (with counterclockwise radians), recurse into `<draw:g>` groups, resolve `draw:custom-shape` enhanced geometry and primitive shapes, honor `draw:layer-set` visibility and `@draw:z-index`, and read `draw:frame/table:table` slide grids.

## Transforms, custom geometry, and primitive shapes

`draw:transform` lists `matrix(...)`, `translate(...)`, `scale(...)`, `rotate(...)`, `skewX(...)`, and `skewY(...)` operations applied left-to-right to shape-local coordinates (for instance, `rotate(r) translate(tx ty)` rotates first and shifts second). `<draw:custom-shape>` pairs `<draw:enhanced-geometry>` (`draw:type`, `svg:viewBox`, `draw:modifiers`, `draw:enhanced-path`, child `draw:equation` `?fN` formulas) with inline `<text:p>` labels, alongside primitive `draw:rect`, `draw:ellipse`/`draw:circle`, `draw:line`, `draw:polygon`, `draw:polyline`, and `draw:path`.

## Text boxes, shadows, layers, groups, and slide tables

`style:graphic-properties` configures inner text areas via `fo:padding*`, `@draw:textarea-vertical-align`, `@draw:textarea-horizontal-align`, `@fo:wrap-option`, and shadows via `@draw:shadow`, `@draw:shadow-offset-x`/`y`, `@draw:shadow-color`, and `@draw:shadow-opacity` (with LibreOffice blur in `loext:shadow-blur`). `<draw:g>` clusters nested shapes in page coordinates without separate `chOff`/`chExt` extents; `draw:layer-set`/`draw:layer` (`@draw:display`) and `@draw:z-index` determine layer visibility and paint order. Presentation tables embed `<table:table>` inside a sized `<draw:frame>`.

## Viewer checklist

- Invert rotation sign when bridging ODF radians and OOXML 60000ths degrees, and apply `draw:transform` left-to-right.
- Sort paint order by `@draw:z-index` and filter layers whose `@draw:display` hides screen output.
- Traverse `<draw:g>` children recursively for slide shape text and evaluate `draw:enhanced-geometry` equations/paths.
- Render `<draw:frame>/<table:table>` cells inside the enclosing frame box.
