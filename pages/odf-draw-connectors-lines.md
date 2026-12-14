---
id: "odf/draw-connectors-lines"
title: "ODF Draw Connectors, Stroke Styles, Dashes, and Line Markers"
format: "ODF Draw"
elements: ["draw:connector","draw:glue-point","draw:stroke-dash","draw:marker","style:graphic-properties"]
facts: ["odf.draw.connector","odf.draw.strokeWidthCap","odf.draw.strokeDash","odf.draw.markers","odf.draw.gluePoints","odf.drawConnectorsLines.viewer"]
tests: ["corpus/odp/p08-connectors-lines-arrows.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Draw Connectors, Stroke Styles, Dashes, and Line Markers

**What a viewer does with it:** link `draw:connector/@draw:start-shape` and `@draw:end-shape` to page shapes (`draw:id` / `xml:id`), map `draw:type` routes (`standard`, `line`, `lines`, `curve`), look up named `draw:stroke-dash` and `draw:marker` definitions in `office:styles`, and honor `draw:stroke="none"`.

## Connectors and glue points

`draw:connector` binds endpoints via `@draw:start-shape` / `@draw:end-shape` and `@draw:start-glue-point` / `@draw:end-glue-point` (cardinal `0..3`, custom glue points `>= 4`).

## Strokes, dashes, and SVG markers

`style:graphic-properties` stores SVG stroke attributes (`svg:stroke-width`, `svg:stroke-color`, `svg:stroke-linecap`), dash mode (`draw:stroke` plus `@draw:stroke-dash`), and start/end markers referencing named `draw:marker` elements (`svg:viewBox`, `svg:d`) inside `office:styles`.

- Skip stroke drawing when `draw:stroke="none"`.
- Resolve `draw:marker-start`/`draw:marker-end` and `draw:stroke-dash` names via `styles.xml`.
- Map `draw:type` routing modes across OOXML connector presets.
