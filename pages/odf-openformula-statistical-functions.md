---
id: "odf/openformula-statistical-functions"
title: "OpenFormula statistical functions (ODF 1.4 §6.18)"
format: "ods"
elements: ["AVERAGE","AVERAGEA","AVERAGEIF","AVERAGEIFS","GEOMEAN","HARMEAN","MEDIAN","MODE","TRIMMEAN","AVEDEV","DEVSQ","STDEV","STDEVA","STDEVP","STDEVPA","VAR","VARA","VARP","VARPA","SKEW","SKEWP","KURT","MAX","MAXA","MIN","MINA","LARGE","SMALL","PERCENTILE","PERCENTRANK","QUARTILE","RANK","FREQUENCY","CORREL","PEARSON","RSQ","COVAR","SLOPE","INTERCEPT","STEYX","FORECAST","LINEST","LOGEST","TREND","GROWTH","PERMUT","PERMUTATIONA","GAMMALN","PHI","GAUSS","STANDARDIZE","CONFIDENCE","FISHER","FISHERINV","PROB","NORMDIST","NORMINV","NORMSDIST","NORMSINV","TDIST","TINV","FDIST","FINV","CHIDIST","CHIINV","CHISQDIST","CHISQINV","GAMMADIST","GAMMAINV","BETADIST","BETAINV","EXPONDIST","LOGNORMDIST","LOGINV","WEIBULL","BINOMDIST","BINOM.DIST.RANGE","CRITBINOM","HYPGEOMDIST","NEGBINOMDIST","POISSON","CHITEST","FTEST","TTEST","ZTEST"]
facts: ["odf.of.stat.centralTendency","odf.of.stat.conditionalAverages","odf.of.stat.deviationSums","odf.of.stat.stdevVarFamily","odf.of.stat.skewKurtosis","odf.of.stat.extremesAndOrder","odf.of.stat.percentilesAndBins","odf.of.stat.correlationCovariance","odf.of.stat.simpleLinearRegression","odf.of.stat.arrayRegressionTrend","odf.of.stat.permutations","odf.of.stat.transformsAndNormals","odf.of.stat.normalDistribution","odf.of.stat.tFChiSqDistributions","odf.of.stat.continuousDistributions","odf.of.stat.discreteDistributions","odf.of.stat.hypothesisTests","odf.of.stat.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenFormula statistical functions

**What a viewer does with it:** evaluate §6.18 statistical functions for descriptive summaries, dispersion, ranks, regression, combinatorics, distribution primitives, and hypothesis-test p-values so analytics in ODS match the OpenFormula numerical model.

## Central tendency and conditional means (§6.18.2–§6.18.6, §6.18.34, §6.18.36, §6.18.47, §6.18.50, §6.18.80)

`odf.of.stat.centralTendency`: core averages span `AVERAGE`, text-aware `AVERAGEA`, geometric and harmonic means, `MEDIAN`, `MODE` with tie rules, and `TRIMMEAN` with symmetric end trimming.

`odf.of.stat.conditionalAverages`: `AVERAGEIF` and `AVERAGEIFS` average values selected by criteria on aligned ranges; empty matches error out and honor the same host criteria flags as other conditional aggregates.

`odf.of.stat.deviationSums`: `AVEDEV` reports mean absolute deviation; `DEVSQ` sums squared deviations from the list mean.

## Dispersion and shape (§6.18.39, §6.18.67, §6.18.68, §6.18.72–§6.18.75, §6.18.82–§6.18.85)

`odf.of.stat.stdevVarFamily`: sample `STDEV` and `VAR` use n−1 denominators; population `STDEVP` and `VARP` use n; A-suffixed variants coerce text and logical inputs like `AVERAGEA`.

`odf.of.stat.skewKurtosis`: `SKEW`, `SKEWP`, and `KURT` need sufficient data points and nonzero spread before reporting asymmetry or tail heaviness.

## Order statistics (§6.18.29, §6.18.40, §6.18.45–§6.18.49, §6.18.57, §6.18.58, §6.18.64, §6.18.65, §6.18.70)

`odf.of.stat.extremesAndOrder`: `MAX`, `MIN`, and their A variants, plus `LARGE` and `SMALL` for kth order statistics.

`odf.of.stat.percentilesAndBins`: `PERCENTILE`, `PERCENTRANK`, `QUARTILE`, and `RANK` sit on sorted-sample logic; `FREQUENCY` bins numeric data into interval counts with an extra overflow bucket.

## Association and regression (§6.18.17, §6.18.18, §6.18.28, §6.18.35, §6.18.38, §6.18.41, §6.18.42, §6.18.56, §6.18.66, §6.18.69, §6.18.76, §6.18.79)

`odf.of.stat.correlationCovariance`: `CORREL`, `PEARSON`, `COVAR`, and `RSQ` need paired arrays of equal shape and skip mismatched non-numeric cells pairwise.

`odf.of.stat.simpleLinearRegression`: `SLOPE`, `INTERCEPT`, `STEYX`, and `FORECAST` implement the scalar linear model on cleaned pairs.

`odf.of.stat.arrayRegressionTrend`: `LINEST` and `LOGEST` return regression arrays; `TREND` and `GROWTH` project new points with fitted coefficients.

## Combinatorics and transforms (§6.16.35, §6.18.16, §6.18.26, §6.18.27, §6.18.33, §6.18.59, §6.18.60, §6.18.61, §6.18.63, §6.18.71)

`odf.of.stat.permutations`: `PERMUT` counts ordered selections without repetition; `PERMUTATIONA` allows repetition.

`odf.of.stat.transformsAndNormals`: helpers include `GAMMALN`, standard normal `PHI` and `GAUSS`, `STANDARDIZE`, `CONFIDENCE`, Fisher transforms, and range `PROB`.

## Distributions (§6.18.7–§6.18.14, §6.18.19–§6.18.22, §6.18.24, §6.18.31, §6.18.32, §6.18.37, §6.18.43, §6.18.44, §6.18.51–§6.18.55, §6.18.62, §6.18.77, §6.18.78, §6.18.86)

`odf.of.stat.normalDistribution`: `NORMDIST`, `NORMINV`, and the standard-normal `NORMSDIST` and `NORMSINV` aliases.

`odf.of.stat.tFChiSqDistributions`: Student `TDIST` and `TINV`, `FDIST` and `FINV`, modern `CHISQDIST` and `CHISQINV`, plus legacy chi aliases.

`odf.of.stat.continuousDistributions`: gamma, beta, exponential, log-normal, and Weibull families with cumulative toggles.

`odf.of.stat.discreteDistributions`: binomial (including range and critical forms), hypergeometric, negative binomial, and Poisson counts.

## Hypothesis tests (§6.18.15, §6.18.30, §6.18.81, §6.18.87)

`odf.of.stat.hypothesisTests`: chi-square goodness-of-fit (`CHITEST` / legacy name), variance `FTEST`, `TTEST` with tail and type modes, and normal `ZTEST`.

## Viewer checklist

`odf.of.stat.viewerChecklist` (inferred): clean paired data before correlation and regression; never mix sample and population spread functions; prepare sorted bins and lookup columns when mixing stats with lookups; validate distribution arguments; alias legacy distribution and test entry points when loading older workbooks.