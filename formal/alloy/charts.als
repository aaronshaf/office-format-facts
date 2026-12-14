module charts

/** Worksheet chart drawings must resolve existing /xl/charts/chartN.xml parts. */

abstract sig TargetPart {}
one sig Chart1, Chart2 extends TargetPart {}

one sig ChartsPackage {
  parts: set TargetPart
}

sig ChartRef {
  refId: one Int,
  target: one TargetPart
}

fact UniqueChartRefIds {
  all disj a, b: ChartRef | a.refId != b.refId
}

pred ValidCharts {
  all r: ChartRef | r.target in ChartsPackage.parts
}

assert NoDanglingChartRef {
  ValidCharts implies (all r: ChartRef | r.target in ChartsPackage.parts)
}

pred hasValidChart {
  ValidCharts and (some ChartRef) and (some ChartsPackage.parts)
}

run hasValidChart for 3
check NoDanglingChartRef for 4

/** Corpus fixture: drawing chart relationship points to missing /xl/charts/chartN.xml part. */
pred corpus_danglingChartPart {
  (some r: ChartRef | r.refId > 0 and r.target not in ChartsPackage.parts) and
  Chart1 in ChartsPackage.parts
}

run corpus_danglingChartPart for 3
