module slide_connectors

/** Connector startShapeId and endShapeId must reference defined shape IDs on the slide. */

sig SlideShape {
  shapeId: one Int
}

one sig SlideCanvas {
  shapes: set SlideShape
}

sig Connector {
  startShapeId: one Int,
  endShapeId: one Int
}

fact UniquePositiveShapeIds {
  all s: SlideCanvas.shapes | s.shapeId >= 1
  all disj a, b: SlideCanvas.shapes | a.shapeId != b.shapeId
}

pred ValidConnectors {
  all c: Connector |
    (c.startShapeId in SlideCanvas.shapes.shapeId) and
    (c.endShapeId in SlideCanvas.shapes.shapeId)
}

assert NoDanglingConnectorEndpoint {
  ValidConnectors implies (
    all c: Connector |
      (c.startShapeId in SlideCanvas.shapes.shapeId) and
      (c.endShapeId in SlideCanvas.shapes.shapeId)
  )
}

pred hasValidConnector {
  ValidConnectors and (some Connector) and (#SlideCanvas.shapes >= 2)
}

run hasValidConnector for 3
check NoDanglingConnectorEndpoint for 4

/** Corpus fixture: connector endShapeId points outside defined slide shapes. */
pred corpus_danglingConnector {
  (some SlideCanvas.shapes) and
  (some c: Connector |
    c.startShapeId in SlideCanvas.shapes.shapeId and
    c.endShapeId >= 1 and
    c.endShapeId not in SlideCanvas.shapes.shapeId)
}

run corpus_danglingConnector for 3
