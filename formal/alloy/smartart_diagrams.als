module smartart_diagrams

/** Every SmartArt <dgm:cxn> must connect two data points that belong to the same diagram, and a connection must not loop a point to itself. */

sig DgmPt {}

sig DgmCxn {
  src: one DgmPt,
  dst: one DgmPt
}

sig DgmDoc {
  pts: set DgmPt,
  cxns: set DgmCxn
}

pred WellFormed {
  all d: DgmDoc, c: d.cxns | c.src in d.pts and c.dst in d.pts and c.src != c.dst
}

pred hasValidDiagram {
  WellFormed and (some d: DgmDoc | some d.cxns and some d.pts)
}

run hasValidDiagram for 3

assert EveryCxnEndpointExists {
  WellFormed implies (all d: DgmDoc, c: d.cxns | c.src in d.pts and c.dst in d.pts)
}

check EveryCxnEndpointExists for 4

/** Corpus fixture: a dgm:cxn references a source point absent from the diagram's point list. */
pred corpus_dgmDanglingCxn {
  some d: DgmDoc, c: d.cxns | c.src not in d.pts
}

run corpus_dgmDanglingCxn for 3
