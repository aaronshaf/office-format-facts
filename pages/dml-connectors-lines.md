---
id: "dml/connectors-lines"
title: "OOXML DrawingML Connectors, Line Strokes, Dashes, and Arrowheads"
format: "OOXML DrawingML"
elements: ["p:cxnSp","a:stCxn","a:endCxn","a:ln","a:prstDash","a:headEnd","a:tailEnd"]
facts: ["dml.connector.shape","dml.line.widthCap","dml.line.joins","dml.line.dashes","dml.line.arrows","dml.line.fillAndNoFill","dml.connectorsLines.viewer"]
tests: ["corpus/pptx/p08-connectors-lines-arrows.pptx","corpus/pptx/alloy-dangling-connector.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# OOXML DrawingML Connectors, Line Strokes, Dashes, and Arrowheads

**What a viewer does with it:** resolve `a:stCxn/@id` and `a:endCxn/@id` to valid slide shape `cNvPr/@id`s, default omitted `a:ln/@w` to `9525` EMU (`<= 20116800`), translate `flat`/`rnd`/`sq` linecaps, suppress strokes with `a:noFill`, and draw preset/custom dashes plus `headEnd`/`tailEnd` markers.

## Connectors and shape attachments

Inside `p:cxnSp/p:nvCxnSpPr/p:cNvCxnSpPr`, `a:stCxn` and `a:endCxn` reference source and target shape IDs (`@id`) and connection sites (`@idx`); dangling IDs are modeled in [slide_connectors.als](../formal/alloy/slide_connectors.als). Preset geometries (`straightConnector1`, `bentConnector3`, `curvedConnector3`, `line`) select routing geometry.

## Stroke properties, dashes, and line ends

`a:ln` specifies stroke width in EMUs (default `9525`, max `20116800`), linecap (`flat`, `rnd`, `sq`), compound type (`sng` default), line join (`round`, `bevel`, `miter`), 11 preset dashes (`a:prstDash`) or custom `a:custDash`, and semantic endpoint markers (`none`, `triangle`, `stealth`, `diamond`, `oval`, `arrow`).

- Treat `a:noFill` as invisible stroke even with positive `@w`.
- Validate connector endpoint IDs before snapping endpoints onto shapes.
- Normalize `flat`/`rnd`/`sq` linecaps to SVG `butt`/`round`/`square`.
