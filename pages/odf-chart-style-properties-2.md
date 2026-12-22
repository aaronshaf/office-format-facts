---
id: "odf/chart-style-properties-2"
title: "ODF chart style properties: attributes interval-major to visible (ODF 1.4 Part 3 §20.28–§20.73)"
format: "ODF 1.4 Schema"
elements: ["style:chart-properties","chart:axis","chart:plot-area","chart:series","chart:data-point","chart:data-label","chart:regression-curve"]
facts: ["odf.chartStyleProps2.axisScaleBoundsAndIntervals","odf.chartStyleProps2.axisTicksLabelsAndFormatting","odf.chartStyleProps2.dataLabelPlacementProperties","odf.chartStyleProps2.stackingBarsPieAndCandlestickProperties","odf.chartStyleProps2.regressionAndMeanValueProperties","odf.chartStyleProps2.threeDimensionalAndSolidTypeProperties","odf.chartStyleProps2.dataPointSymbolsAndSplineParameters","odf.chartStyleProps2.dataHandlingVisibilityAndDeprecatedAttributes","odf.chartStyleProps2.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF chart style properties: attributes interval-major to visible

**What a viewer does with it:** compute axis scales, ticks, and label staggering/formatting, position positive and negative data labels by chart class, render stacked/percentage/bar/pie/candlestick layouts, fit mean and regression curves, handle 3D shearing and bar solids, pick marker symbols and spline parameters, handle empty cells and visibility, and defer deprecated attributes to their replacements.

## Axis scale, bounds, and intervals (§20.28–§20.29, §20.36–§20.37, §20.39–§20.40, §20.51)

All attributes below apply to `chart:axis` styles:

| Attribute | Type | Default | Role / Formula |
|-----------|------|---------|----------------|
| `chart:interval-major` | `double` | — | Major tick spacing `x` with `chart:major-origin` `w` (§20.436): linear `w + n * x`, logarithmic `w * 10^(n * x)` for integer `n` |
| `chart:interval-minor-divisor` | `positiveInteger` | — | Divisor `m` between consecutive major ticks `a`, `b` (`k = 1..m-1`): `a + ((b - a) / m) * k` if `chart:minor-logarithmic` (§20.437) is `false`; `a * (b / a)^(k / m)` if `true` |
| `chart:logarithmic` | `boolean` | `false` | `true` for logarithmic scaling; `false` for proportional linear scaling |
| `chart:minimum` | `double` | — | Explicit lower bound of the axis scale |
| `chart:maximum` | `double` | — | Explicit upper bound of the axis scale |
| `chart:origin` | `double` | — | Series baseline (e.g. bar start or area baseline); overridden on the first y-axis by the first x-axis's `chart:axis-position` (§20.6) |
| `chart:reverse-direction` | `boolean` | `false` | Reverses axis direction relative to default orientation (x left-to-right, y bottom-to-top, left-handed 3D Cartesian before `chart:vertical="true"` swap, counter-clockwise polar) |

## Axis ticks, label arrangement, and number format linking (§20.31, §20.35, §20.64, §20.66–§20.70)

All attributes below apply to `chart:axis` styles:

- **Tick mark visibility (`boolean`):** `chart:tick-marks-major-inner`, `chart:tick-marks-major-outer`, `chart:tick-marks-minor-inner`, and `chart:tick-marks-minor-outer` toggle inward and outward major/minor ticks. Setting both inner and outer `true` for the same tier draws a single crossing tick mark.
- **`chart:tick-mark-position` (`at-labels` | `at-axis` | `at-labels-and-axis`):** places ticks beside labels, at the axis line, or both. Only alters layout when `chart:axis-label-position` is `outside-start` or `outside-end`; assumed to be `at-labels-and-axis` when omitted while `chart:axis-position` is given.
- **`chart:label-arrangement` (`side-by-side` | `stagger-even` | `stagger-odd`):** keeps labels on one line (`side-by-side`) or staggers alternate rows using 1-based counting (first label is odd), keeping even or odd labels respectively on the main line.
- **`chart:text-overlap` (`boolean`):** forbids overlapping axis labels when `false` and allows them when `true`.
- **`chart:link-data-style-to-source` (`boolean`):** valid only in chart documents embedded in a data-providing host document; `true` inherits axis-label number formatting from the source document and `false` uses `style:data-style-name` (§19.473).

## Data label placement (§20.32–§20.33)

Both `chart:label-position` (evaluated on `chart:data-label`, `chart:data-point`, `chart:series`, or `chart:plot-area`) and `chart:label-position-negative` share the 13 tokens: `avoid-overlap`, `center`, `top`, `top-right`, `right`, `bottom-right`, `bottom`, `bottom-left`, `left`, `top-left`, `inside`, `outside`, and `near-origin`.

- `avoid-overlap` runs a collision-avoiding placement algorithm.
- `inside` places labels inside the datum: along the slice bisector aligned to the outer radius (pie), inside the bar at the value end (bar), or toward plot center (polar).
- `outside` places labels outside the datum: outside the rim aligned to the outer radius (pie), outside the bar at the value end (bar), or away from plot center (polar).
- `near-origin` places labels inside the datum near its origin: opposite end of the bar from `inside` (bar) or along the baseline (area).
- `chart:label-position-negative` overrides placement for negative values only when `chart:label-position` is also specified; otherwise it is ignored, and omitting it applies `chart:label-position` to all values.

## Stacking, bars, pie offset, and candlesticks (§20.30, §20.41–§20.43, §20.59, §20.72)

| Attribute | Type | Applies to | Role |
|-----------|------|------------|------|
| `chart:japanese-candle-stick` | `boolean` | `chart:plot-area` | Stock charts: `true` draws colored open/close bars based on open vs close; `false` draws left/right tick lines |
| `chart:overlap` | `integer` | `chart:axis` (`chart:dimension="y"`) | Intra-category bar overlap as integer percentage of one bar width (negative values create gaps); per y-axis when `chart:group-bars-per-axis="true"` |
| `chart:percentage` | `boolean` | `chart:plot-area` | Accumulates category values normalized to 100% on a percentage y-axis (`false` has no effect) |
| `chart:pie-offset` | `nonNegativeInteger` | `chart:data-point`, `chart:series` | Radial offset as percentage of circle radius (circle charts) or extra percentage of ring thickness (ring charts) |
| `chart:stacked` | `boolean` | `chart:plot-area` | Accumulates series values within each category when `true` |
| `chart:vertical` | `boolean` | `chart:plot-area` | `false` = horizontal x-axis / vertical y-axis (column chart); `true` = vertical x-axis / horizontal y-axis (bar chart) |

## Regression curves and mean value (§20.38, §20.44–§20.50)

| Attribute | Type / Values | Default | Constraint / Role |
|-----------|---------------|---------|-------------------|
| `chart:mean-value` | `boolean` | — | `chart:plot-area` or `chart:series`: toggles statistical mean reference line |
| `chart:regression-type` | `none` \| `linear` \| `logarithmic` \| `moving-average` \| `exponential` \| `power` \| `polynomial` | `none` | `chart:regression-curve`, `chart:series`, or `chart:plot-area`: selects fitted model (`A*x+B`, `A*ln(x)+B`, `A*e^(B*x)`, `A*x^B`, polynomial degree `n`, or moving average over `k` points) |
| `chart:regression-name` | `string` | `""` | Custom name for the regression curve |
| `chart:regression-force-intercept` | `boolean` | `false` | Only with `linear`, `exponential`, or `polynomial`; fixes y-intercept to `chart:regression-intercept-value` |
| `chart:regression-intercept-value` | `double` | `0` (`linear`/`polynomial`), `1` (`exponential`) | Evaluated only with `chart:regression-force-intercept` |
| `chart:regression-max-degree` | `positiveInteger` (`>= 2`) | `2` | Only with `chart:regression-type="polynomial"` |
| `chart:regression-period` | `positiveInteger` (`>= 2`) | `2` | Only with `moving-average`; window `k` over `N` points yields `N - k + 1` vertices with `s_i = (1/k) * sum_{z=i..i+k-1} y_z` |
| `chart:regression-moving-type` | `prior` \| `central` \| `averaged-abscissa` | `prior` | Only with `moving-average`; abscissa `r_i` is `x_{i+k-1}` (`prior`), `x_{i+k/2}` even `k` / `x_{i+(k-1)/2}` odd `k` (`central`), or `(1/k) * sum_{z=i..i+k-1} x_z` (`averaged-abscissa`) |

## 3D view and bar solids (§20.52, §20.56, §20.65)

- **`chart:three-dimensional` (`boolean`, `chart:plot-area`):** toggles 3D scene rendering.
- **`chart:right-angled-axes` (`boolean`, `chart:plot-area`):** ignored unless `chart:three-dimensional="true"`; `true` shears instead of rotating the 3D scene so projected Cartesian x- and y-axes stay horizontal and vertical (`false` has no effect).
- **`chart:solid-type` (`cuboid` | `cylinder` | `cone` | `pyramid`, `chart:data-point` / `chart:series` / `chart:plot-area`):** selects the 3D bar solid geometry.

## Data point symbols and spline parameters (§20.57–§20.58, §20.60–§20.63)

- **`chart:symbol-type` (`none` | `automatic` | `named-symbol` | `image`, `chart:data-point` / `chart:series` / `chart:plot-area`):** omits markers (`none`), lets the viewer pick a different built-in marker for each series (`automatic`), picks `chart:symbol-name` (`named-symbol`), or renders `chart:symbol-image` (`image`, §17.23).
- **`chart:symbol-name`:** used only with `chart:symbol-type="named-symbol"` (implementation-defined glyphs). Valid names in automatic cycle order: `square`, `diamond`, `arrow-down`, `arrow-up`, `arrow-right`, `arrow-left`, `bow-tie`, `hourglass`, `circle`, `star`, `x`, `plus`, `asterisk`, `horizontal-bar`, `vertical-bar`.
- **`chart:symbol-width` and `chart:symbol-height` (`nonNegativeLength`):** marker dimensions when `chart:symbol-type` is not `none`.
- **`chart:spline-order` (`positiveInteger`):** polynomial degree used with `chart:interpolation="b-spline"`.
- **`chart:spline-resolution` (`positiveInteger`):** straight segments between consecutive points whenever `chart:interpolation` is not `none`.

## Data handling, visibility, and deprecated attributes (§20.34, §20.53–§20.55, §20.71, §20.73)

| Attribute | Type / Values | Default | Status / Applies to | Role |
|-----------|---------------|---------|---------------------|------|
| `chart:treat-empty-cells` | `use-zero` \| `leave-gap` \| `ignore` | `ignore` (scatter); `leave-gap` (others) | `chart:plot-area` | Substitutes zero, breaks continuous lines, or skips missing/invalid points while continuing |
| `chart:sort-by-x-values` | `boolean` | — | `chart:plot-area` | Plots points in ascending x order instead of source order (for charts with x-values such as scatter) |
| `chart:scale-text` | `boolean` | — | Any chart object with text | Scales text when the containing chart resizes |
| `chart:visible` | `boolean` | `true` | `chart:axis`, `chart:series` | Shows or hides the styled axis or series |
| `chart:lines` | `boolean` | — | **Deprecated** | Legacy connecting-line toggle; superseded by `draw:stroke` (§20.167) |
| `chart:series-source` | `columns` \| `rows` | — | **Deprecated**, `chart:plot-area` | Legacy orientation of tabular series data (e.g. local `table:table`); overridden by `chart:values-cell-range-address` on `chart:series` |

## Viewer checklist

- Compute major ticks from `chart:interval-major` + `chart:major-origin`, minor ticks from `chart:interval-minor-divisor` + `chart:minor-logarithmic`, and let the first x-axis `chart:axis-position` override `chart:origin` on the first y-axis.
- Collapse matching inner/outer tick flags into one crossing tick, apply `chart:tick-mark-position` only for `outside-start`/`outside-end` labels (defaulting to `at-labels-and-axis` when `axis-position` is set), and use 1-based indexing for `stagger-even`/`stagger-odd`.
- Ignore `chart:label-position-negative` unless `chart:label-position` is also set, and interpret `inside`/`outside`/`near-origin` per chart class.
- Treat negative `chart:overlap` as intra-category bar spacing per y-axis, use `chart:vertical` to separate bar from column charts, and evaluate `chart:japanese-candle-stick`, `chart:stacked`, `chart:percentage`, and `chart:pie-offset` on their target elements.
- Default `chart:regression-type` to `none`, gate intercept overrides on linear/exponential/polynomial (default `1` for exponential, `0` otherwise), enforce `>= 2` for `regression-max-degree` and `regression-period`, and compute moving-average abscissas per `prior`/`central`/`averaged-abscissa`.
- Default `chart:treat-empty-cells` to `ignore` for scatter charts and `leave-gap` otherwise, keep axes/series visible unless `chart:visible="false"`, gate `chart:right-angled-axes` on `chart:three-dimensional="true"`, and defer deprecated `chart:lines`/`chart:series-source` to `draw:stroke` and explicit series ranges.
