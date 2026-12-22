---
id: "odf/chart-style-properties-1"
title: "ODF chart style properties: container elements and attributes angle-offset to interpolation (ODF 1.4 Part 3 §17.22–§17.24, §20.2–§20.27)"
format: "ODF 1.4 Schema"
elements: ["style:chart-properties","chart:symbol-image","chart:label-separator"]
facts: ["odf.chartStyleProps1.chartPropertiesAndChildElements","odf.chartStyleProps1.autoPlacementAndPolarPlotGeometry","odf.chartStyleProps1.axisPositionAndLabelVisibility","odf.chartStyleProps1.barGroupingGapAndConnectors","odf.chartStyleProps1.dataLabelContentControls","odf.chartStyleProps1.errorIndicatorProperties","odf.chartStyleProps1.lineAndScatterInterpolation","odf.chartStyleProps1.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF chart style properties: container elements and attributes angle-offset to interpolation

**What a viewer does with it:** read chart formatting rules from `style:chart-properties` (plus optional `chart:symbol-image` and `chart:label-separator` children), resolve automatic placement/sizing and polar plot geometry, anchor axes and labels, group bars with gap widths and connectors, assemble data label parts, compute error bars, and evaluate line/scatter interpolation modes.

## Container and child elements (§17.22–§17.24)

| Element | Allowed parent | Attributes | Children | Notes |
|---------|----------------|------------|----------|-------|
| `style:chart-properties` | `style:style` (§16.2), `style:default-style` (§16.4) | `chart:*` (§20.2–§20.73, `chart:major-origin`, `chart:minor-logarithmic`), `style:direction`, `style:rotation-angle`, `text:line-break` | `chart:label-separator`, `chart:symbol-image` | Holds chart formatting attributes and helper elements |
| `chart:symbol-image` | `style:chart-properties` | `xlink:href` (§19.916) | none | Image marker for data points; use only with `chart:symbol-type="image"` |
| `chart:label-separator` | `style:chart-properties` | none | `text:p` (§5.1.3) | Delimiter between numeric, percentage (§20.8), and category (§20.11) label parts |

`chart:label-separator` applies to styles on `chart:data-label`, `chart:data-point`, `chart:series`, or `chart:plot-area`. When absent on a `chart:data-label` style, viewers inherit the separator from an enclosing element's chart style; if omitted everywhere, the default separator is a single ASCII space (`U+0020`).

## Auto placement, hidden cells, and polar geometry (§20.2–§20.4, §20.12, §20.25–§20.26)

| Attribute | Type / Values | Default | Applies to | Role |
|-----------|---------------|---------|------------|------|
| `chart:angle-offset` | `angle` | `90deg` | `chart:plot-area` | Counter-clockwise rotation of polar coordinates in circle, ring, and polar charts |
| `chart:auto-position` | `boolean` | `true` if `svg:x`/`svg:y` omitted; `false` if set | Elements with `svg:x`, `svg:y` | `true` ignores explicit `svg:x`/`svg:y` and lets the viewer place the object |
| `chart:auto-size` | `boolean` | `true` if `svg:width`/`svg:height` omitted; `false` if set | Elements with `svg:width`, `svg:height` | `true` ignores explicit `svg:width`/`svg:height` and lets the viewer size the object |
| `chart:deep` | `boolean` | — | `chart:plot-area` | Places series along the z-axis (labeling z-axis with series names); ignored unless `chart:three-dimensional="true"` |
| `chart:hole-size` | `percent` | — | `chart:plot-area` | Inner hole diameter of a ring chart as a percentage of the outermost ring diameter |
| `chart:include-hidden-cells` | `boolean` | `true` | `chart:plot-area` | Plots values from hidden cells when `true`; omits them when `false` |

## Axis position and label visibility (§20.5–§20.6, §20.13)

All three attributes apply to `chart:axis` styles:

- **`chart:axis-position` (`start` | `end` | `double`):** places the axis line along the crossing axis scale (first y-axis for an x-axis, first x-axis for a y-axis). `start` and `end` snap to the crossing axis ends; a `double` value places the axis at that numeric value or 1-based category index when the crossing axis displays categories.
- **`chart:axis-label-position` (`near-axis` | `near-axis-other-side` | `outside-start` | `outside-end`):** defaults to `near-axis` when omitted while `chart:axis-position` is set. `near-axis` puts labels adjacent to the axis line (outside the coordinate box when `axis-position` is `start` or `end`, otherwise toward lower crossing-axis values); `near-axis-other-side` picks the opposite side; `outside-start` and `outside-end` place labels outside the coordinate region at the crossing axis's minimum or maximum side.
- **`chart:display-label` (`boolean`):** toggles tick/category labels rendered along the axis line itself, independent of the `chart:title` axis caption.

## Bar grouping, gap width, and connectors (§20.7, §20.23–§20.24)

| Attribute | Type | Applies to | Role |
|-----------|------|------------|------|
| `chart:connect-bars` | `boolean` | `chart:plot-area` | Draws connecting lines between bars in the same series when `true` |
| `chart:gap-width` | `integer` | `chart:axis` (`chart:dimension="y"`) | Gap between adjacent category bar groups as an integer percentage of a single bar width; independent per y-axis when `chart:group-bars-per-axis="true"` |
| `chart:group-bars-per-axis` | `boolean` | `chart:plot-area` | `false` groups all bars on the same x-axis side by side across y-axes; `true` groups only bars sharing both x- and y-axis |

## Data label content controls (§20.8–§20.11)

All four attributes apply to styles on `chart:data-label`, `chart:data-point`, `chart:series`, or `chart:plot-area`:

- **`chart:data-label-number` (`none` | `value` | `percentage` | `value-and-percentage`, default `none`):** selects numeric and/or percentage output. `style:data-style-name` (§19.473) formats the raw value and `style:percentage-data-style-name` (§19.511) formats the percentage.
- **`chart:data-label-series` (`boolean`):** toggles display of the owning series name.
- **`chart:data-label-symbol` (`boolean`):** toggles display of the legend swatch symbol inside the data label.
- **`chart:data-label-text` (`boolean`):** toggles display of the category text inside the data label.

## Error indicator properties (§20.14–§20.22)

`chart:error-category` applies to `chart:error-indicator`, `chart:series`, or `chart:plot-area` styles and defaults to `none` (no error bars drawn). Direction visibility uses `chart:error-lower-indicator` (`boolean`, negative subtracted) and `chart:error-upper-indicator` (`boolean`, positive added), paired with `chart:error-category`.

| `chart:error-category` value | Behavior and paired attributes |
|------------------------------|--------------------------------|
| `none` | Suppress error bars |
| `constant` | Fixed absolute extents via `chart:error-lower-limit` (`double`) and `chart:error-upper-limit` (`double`) |
| `percentage` | Fixed percentage of each data point via `chart:error-percentage` (`double`) |
| `error-margin` | Fixed percentage of the series maximum via `chart:error-margin` (`double`) |
| `cell-range` | External negative/positive ranges via `chart:error-lower-range` and `chart:error-upper-range` (`cellRangeAddressList`) |
| `variance` | Series variance assuming equal distribution |
| `standard-deviation` | Series standard deviation assuming equal distribution |
| `standard-error` | Standard error (standard deviation of the series mean) |

## Line and scatter interpolation (§20.27)

`chart:interpolation` applies to `chart:plot-area` or `chart:series` styles on line and scatter charts:

- **`none`:** straight segments connecting consecutive data points.
- **`b-spline`:** identical to `none` when `chart:spline-resolution` (§20.58) is `1`. For resolution `k > 1` and degree `p` from `chart:spline-order` (§20.57), drop consecutive duplicate points, parameterize with centripetal `0.5`-power chord lengths, solve for degree-`p` B-spline control points (evaluable via de Boor's algorithm), sample `k` segments per span, and connect with straight lines.
- **`cubic-spline`:** same as `none` at resolution `1`; above that, smooth piecewise curves are fitted through the points (natural ends when open, periodic joins when the first and last point coincide) and the sampled points are joined by straight segments.
- **Step modes** between `(x_i, y_i)` and `(x_{i+1}, y_{i+1})`:
  - `step-start`: vertical step at start through `(x_i, y_{i+1})`.
  - `step-end`: horizontal run then vertical step at end through `(x_{i+1}, y_i)`.
  - `step-center-x`: vertical step at horizontal midpoint `(x_i + x_{i+1}) / 2`.
  - `step-center-y`: vertical step at `x_i` to mean ordinate `(y_i + y_{i+1}) / 2`, horizontal run to `x_{i+1}`, then step to `y_{i+1}`.

## Viewer checklist

- Read `style:chart-properties` inside `style:style` or `style:default-style`; load `chart:symbol-image` only when `chart:symbol-type="image"` and inherit `chart:label-separator` from ancestor chart styles with `U+0020` as fallback.
- Apply `chart:angle-offset` (`90deg` default) and `chart:hole-size` on polar/ring plots, include hidden cells unless `chart:include-hidden-cells="false"`, and ignore `chart:deep` unless `chart:three-dimensional="true"`.
- Default `chart:auto-position` and `chart:auto-size` to `true` when explicit SVG position/size attributes are absent and `false` when specified.
- Anchor axes via `chart:axis-position` (numeric coordinate or 1-based category index on the crossing axis), assume `chart:axis-label-position="near-axis"` when `axis-position` is set without `label-position`, and keep `chart:display-label` separate from `chart:title`.
- Group bars across y-axes unless `chart:group-bars-per-axis="true"`, apply per-y-axis `chart:gap-width`, and assemble data labels from enabled value/percentage/series/symbol/category flags formatted with linked data styles.
- Suppress error bars for `chart:error-category="none"`, match constant/percentage/error-margin/cell-range parameters to their modes, and treat spline interpolation with resolution `1` as straight lines.
