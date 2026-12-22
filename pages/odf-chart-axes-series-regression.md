---
id: "odf/chart-axes-series-regression"
title: "ODF chart axes, series, domains, and statistical overlays (ODF 1.4 Part 3 §11.9–§11.13, §11.16–§11.19)"
format: "ODF 1.4 Schema"
elements: ["chart:axis","chart:categories","chart:grid","chart:series","chart:domain","chart:mean-value","chart:error-indicator","chart:regression-curve","chart:equation"]
facts: ["odf.chartSeries.axisElement","odf.chartSeries.categoriesElement","odf.chartSeries.gridElement","odf.chartSeries.seriesElement","odf.chartSeries.domainCardinalityAndOrder","odf.chartSeries.meanValueElement","odf.chartSeries.errorIndicatorElement","odf.chartSeries.regressionCurveElement","odf.chartSeries.equationElement","odf.chartSeries.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF chart axes, series, domains, and statistical overlays

**What a viewer does with it:** attach titles, grid lines, and category labels (with `chart:data-source-has-labels` fallback) to `chart:axis`, interpret `chart:domain` coordinate ranges by chart class (including y-then-x ordering for bubble and surface plots and per-class reuse), and draw series statistical overlays (`chart:mean-value`, `chart:error-indicator`, `chart:regression-curve`, and `chart:equation`).

## Axes, categories, and grids (§11.9–§11.11)

`chart:axis` sits inside `chart:plot-area`, takes `chart:dimension`, `chart:name`, and `chart:style-name`, and may contain `chart:categories`, `chart:grid`, and `chart:title`.

- **`chart:categories`:** empty child of `chart:axis` carrying `table:cell-range-address` for category-axis labels. When either `chart:categories` or `table:cell-range-address` is omitted, viewers evaluate `chart:data-source-has-labels` on the enclosing `chart:plot-area`.
- **`chart:grid`:** empty child of `chart:axis` carrying `chart:class` and `chart:style-name` to specify axis grid lines.

## Data series and coordinate domains (§11.12–§11.13)

`chart:series` sits inside `chart:plot-area` and accepts `chart:attached-axis`, `chart:class`, `chart:label-cell-address`, `chart:style-name`, `chart:values-cell-range-address`, and `xml:id`. Its allowed children are `chart:data-label`, `chart:data-point`, `chart:domain`, `chart:error-indicator`, `chart:mean-value`, and `chart:regression-curve`.

Multi-coordinate chart types supply extra input ranges via empty `chart:domain` children (each holding `table:cell-range-address`):

| Chart class | Required/allowed `chart:domain` count | Coordinate assignment |
|-------------|----------------------------------------|-----------------------|
| Scatter | 1 | `x`-coordinates |
| Bubble | 2 | 1st = `y`-coordinates, 2nd = `x`-coordinates |
| Surface | up to 2 | 1st = `y`-coordinates, 2nd = `x`-coordinates |

At least one `chart:series` of a given `chart:class` must declare the needed `chart:domain` children; other series sharing that `chart:class` may omit them and reuse the previously declared domain values for that class.

## Statistical overlays and equations (§11.16–§11.19)

| Element | Parent | Attributes | Children | Role |
|---------|--------|------------|----------|------|
| `chart:mean-value` | `chart:series` | `chart:style-name` | none | Mean-value line style |
| `chart:error-indicator` | `chart:series` | `chart:dimension`, `chart:style-name` | none | Error bars along an axis dimension |
| `chart:regression-curve` | `chart:series` | `chart:style-name` | `chart:equation` | Trendline properties |
| `chart:equation` | `chart:regression-curve` | `chart:automatic-content`, `chart:display-equation`, `chart:display-r-square`, `chart:style-name`, `svg:x`, `svg:y` | `text:p` | Regression formula and R-squared callout |

## Viewer checklist

- Resolve category labels from `chart:categories/@table:cell-range-address`, falling back to `chart:plot-area/@chart:data-source-has-labels` when the element or range attribute is omitted.
- Read `chart:domain` ranges in class-specific order: 1 `x` range for scatter, 2 ranges (`y` then `x`) for bubble, and up to 2 ranges (`y` then `x`) for surface.
- Reuse previously defined `chart:domain` ranges for subsequent `chart:series` elements with the same `chart:class` when they omit `chart:domain`.
- Render `chart:mean-value` lines, `chart:error-indicator` bars (scoped by `chart:dimension`), and `chart:regression-curve` trendlines with `chart:equation` callouts governed by `chart:display-equation`, `chart:display-r-square`, `chart:automatic-content`, `svg:x`/`svg:y`, and `text:p`.
