---
id: "odf/draw-shapes-tables"
title: "ODF draw transforms, custom shapes, groups, and presentation tables"
format: "ODF 1.4 Presentation"
elements: ["draw:transform","draw:custom-shape","draw:enhanced-geometry","draw:g","draw:frame"]
facts: ["odf.draw.transformList","odf.draw.customShape","odf.draw.group","odf.draw.frameTable","odf.shapesTables.viewer"]
tests: ["corpus/odp/p03-shapes-group-table.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF drawing transforms, custom shapes, and slide tables

**What a viewer does with it:** evaluate `draw:transform` functions (with counterclockwise radians), recurse into `<draw:g>` groups, inspect `draw:custom-shape` enhanced geometry, and read `draw:frame/table:table` slide grids.

## Transforms and custom geometry

`draw:transform` lists `rotate(...)`, `translate(...)`, `scale(...)`, and skew operations using counterclockwise radians for angles. `<draw:custom-shape>` pairs parametric `<draw:enhanced-geometry>` modifiers with inline `<text:p>` labels.

## Groups and slide tables

`<draw:g>` clusters nested shapes in page coordinates without separate `chOff`/`chExt` extents. Presentation tables embed `<table:table>` inside a sized `<draw:frame>`.

## Viewer checklist

- Invert rotation sign when bridging ODF radians and OOXML 60000ths degrees.
- Traverse `<draw:g>` children recursively for slide shape text.
- Render `<draw:frame>/<table:table>` cells inside the enclosing frame box.
