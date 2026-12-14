module pivot_caches

/** PivotTable definitions must reference an existing pivotCacheDefinition part in the workbook package. */

abstract sig CacheDefPart {}
one sig Cache1, Cache2 extends CacheDefPart {}

one sig WorkbookPkg {
  caches: set CacheDefPart
}

sig PivotTablePart {
  cacheRef: one CacheDefPart
}

pred ValidPivotCaches {
  all p: PivotTablePart | p.cacheRef in WorkbookPkg.caches
}

assert NoDanglingPivotCache {
  ValidPivotCaches implies (all p: PivotTablePart | p.cacheRef in WorkbookPkg.caches)
}

pred hasValidPivot {
  ValidPivotCaches and (some PivotTablePart) and (some WorkbookPkg.caches)
}

run hasValidPivot for 3
check NoDanglingPivotCache for 4

/** Corpus fixture: xl/pivotTables/pivotTable1.xml.rels links a cache definition omitted from xl/pivotCache/. */
pred corpus_missingPivotCache {
  (some WorkbookPkg.caches) and
  (some p: PivotTablePart | p.cacheRef not in WorkbookPkg.caches)
}

run corpus_missingPivotCache for 3
