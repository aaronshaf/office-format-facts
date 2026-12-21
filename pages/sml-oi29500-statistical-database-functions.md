---
id: "sml/oi29500-statistical-database-functions"
title: "SpreadsheetML statistical, database, and cube functions: MS-OI29500 notes for Excel behaviour (Part 1 §18.17.7)"
format: "Office Open XML SpreadsheetML (predefined worksheet functions)"
elements: ["f"]
facts: ["sml.oi29500StatisticalDatabase.avedevAverageVariants","sml.oi29500StatisticalDatabase.inverseDistributionFns","sml.oi29500StatisticalDatabase.confidenceCorrelCounts","sml.oi29500StatisticalDatabase.discreteDistributions","sml.oi29500StatisticalDatabase.devsqMeansMin","sml.oi29500StatisticalDatabase.regressionTrendLine","sml.oi29500StatisticalDatabase.percentileRankRank","sml.oi29500StatisticalDatabase.stdevVarFamily","sml.oi29500StatisticalDatabase.trimTestWeibullZ","sml.oi29500StatisticalDatabase.databaseFieldColumns","sml.oi29500StatisticalDatabase.dbDollarFracYear","sml.oi29500StatisticalDatabase.fvPvPaymentTiming","sml.oi29500StatisticalDatabase.ifNCubePivot"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Statistical, database, financial, and cube helpers

**What a viewer does with it:** mirror Excel when dispersion, inverse distribution, counting, regression, database, depreciation, securities fractional-dollar, annuity, and OLAP builtins diverge from the published function text.

## Averages, counts, and discrete laws

AVEDEV uses mean absolute deviation from the list mean. AVERAGEA counts text as zero; AVERAGEIF and AVERAGEIFS surface #DIV/0! on empty numeric averages and require matching range shapes. CONFIDENCE assumes a normal distribution. CORREL maps series means correctly. COUNT and COUNTA accept broad argument kinds; COUNTIFS has no separate count-range. CRITBINOM truncates trials; NEGBINOMDIST closes probability endpoints; POISSON allows zero mean with a corrected cumulative sum; PROB needs probabilities summing to 1; LOGNORMDIST and NORMSDIST return cumulative probabilities.

## Spread, order, and trend statistics

DEVSQ errors on all-non-numeric refs; GEOMEAN and HARMEAN reject non-positive values; MIN and MINA pick the smallest entry. FORECAST, INTERCEPT, LINEST, LOGEST, SLOPE, and PEARSON distinguish sample points from means, guard collinearity, and use exponential curve exponents as in Excel. PERCENTILE on an empty set is 0; PERCENTRANK truncates significance; RANK needs membership. STDEV/VAR families map x, mean, and n and return #DIV/0! on tiny samples or empty populations. TRIMMEAN rejects percent ≥ 1; TTEST limits test-type; WEIBULL names its own distribution; ZTEST checks sigma.

## Database, depreciation, and time on money

D* functions treat field as the value column to aggregate. DB limits periods and uses a single optional month argument. DOLLARDE and DOLLARFR implement securities-style scaling. YEARFRAC embeds basis tables without a basis parameter. FV and PV allow flexible payment-type coercion, optional cashflows, and non-truncated periods on FV.

## Logical, pivot, and cube extras

IF may nest without the seven-level cap; N does not treat arrays specially. GETPIVOTDATA makes the first field/item pair optional. CUBEKPIMEMBER documents KPI weight and timeframe members; CUBESET and CUBESETCOUNT return #N/A on invalid sort or set expressions.

## Viewer checklist

- Apply endpoint probability rules and optional iteration for inverse distributions.
- Keep regression, dispersion, and rank helpers on Excel mappings and error codes.
- Aim database field columns at data, not criteria, and match cube #N/A paths.