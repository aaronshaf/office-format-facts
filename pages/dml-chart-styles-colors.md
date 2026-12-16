---
id: "dml/chart-styles-colors"
title: "Chart Style and Chart Colors parts (MS-ODRAWXML §2.1, §2.8)"
format: "ooxml"
facts: ["dml.chartStyle.partsPackaging","dml.chartStyle.vocabulary","dml.chartStyle.chartStyleContentModel","dml.chartStyle.styleEntryRoles","dml.chartStyle.styleEntryStructure","dml.chartStyle.styleReference","dml.chartStyle.fontReference","dml.chartStyle.styleColorIndex","dml.chartStyle.colorStylePalette","dml.chartStyle.colorStyleVariation","dml.chartStyle.colorStyleMethod","dml.chartStyle.markerLayout","dml.chartStyle.entryModifiers","dml.chartStyle.referenceModifiers","dml.chartStyle.phClrResolution","dml.chartStyle.explicitChartFormatting","dml.chartStyle.textBodyProps"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Chart style and color-style parts

**What a viewer does with it:** from the Chart part, follow optional `relationships/chartStyle` and `relationships/chartColorStyle` siblings, parse `cs:chartStyle` and `cs:colorStyle` trees, resolve theme-matrix references and expanded palette slots, then apply defaults per chart role before overlaying explicit `c:spPr` / `c:txPr` on the live chart.

## OPC packaging

| Part | Media type | Relationship from Chart part | Root element |
|------|------------|------------------------------|--------------|
| Chart Style | `application/vnd.ms-office.chartstyle+xml` | `relationships/chartStyle` | `cs:chartStyle` |
| Chart Colors | `application/vnd.ms-office.chartcolorstyle+xml` | `relationships/chartColorStyle` | `cs:colorStyle` |

Both parts must sit beside the Chart part in the package. The color part feeds palette data that resolves placeholders referenced from the style part.

## `CT_ChartStyle` slots

One `CT_ChartStyle` document lists mandatory `CT_StyleEntry` children for each visual role (axes, gridlines, legend, plot area 2-D/3-D, data points for bar/line/surface variants, leader lines, trendlines, walls/floor, and so on). Optional `dataLabelCallout`, `dataPointMarkerLayout`, and `extLst` may appear. An optional unsigned `@id` may identify the style instance.

Map geometry to the correct slot: for example `dataPoint` covers common 2-D fills, `dataPointLine` covers line/scatter/radar points, `dataPoint3D` covers 3-D bodies, and `dataPointWireframe` covers surface wireframes.

## `CT_StyleEntry` resolution

Each entry requires `lnRef`, `fillRef`, `effectRef`, and `fontRef`:

- **Matrix refs** (`CT_StyleReference`) pick themed line/fill/effect columns via `idx`, optionally augmented by literal `EG_ColorChoice` colors or `styleClr` indices into `CT_ColorStyle`.
- **Font ref** (`CT_FontReference`) picks a themed font collection index with the same color options.
- **Overrides:** optional `spPr`, `defRPr`, and `bodyPr` override matrix results; `lineWidthScale` multiplies themed line width (default `1.0`).
- **Modifiers:** `mods` lists `allowNoFillOverride` / `allowNoLineOverride` so downstream edits may force empty fill or line.

When overrides contain `schemeClr` with `phClr`, substitute the color obtained from `fillRef`, `lnRef`, `effectRef`, or `fontRef` on that same entry.

Reference-level `mods` may include `ignoreCSTransforms`, which skips `CT_StyleColor` transform children when resolving `styleClr`.

## Color palette (`CT_ColorStyle`)

The Chart Colors part lists base swatches (`EG_ColorChoice`) plus zero or more `CT_ColorStyleVariation` blocks. Each variation applies an ordered transform stack to every base color, producing an expanded palette (base colors repeated per variation). Attribute `meth` (required) selects how an element index maps into that expanded list:

| Method | Behavior (summary) |
|--------|--------------------|
| `cycle` | index modulo palette length |
| `withinLinear` / `withinLinearReversed` | first palette color with brightness tied to index vs object count |
| `acrossLinear` / `acrossLinearReversed` | cycle palette with brightness tied to index vs object count |

Unknown `meth` strings behave like `cycle`. `CT_StyleColor/@val` may be a numeric index, `auto` (derive index from element ordering), or an unrecognized string (treated as index `0`).

## Markers and precedence

Optional `CT_MarkerLayout` under `dataPointMarkerLayout` sets default marker `symbol` (circle, square, diamond, …) and `size` (2–72 pt).

Rendering precedence for a chart node:

1. Defaults from the matching `CT_StyleEntry` (matrix refs → optional entry `spPr`/`defRPr`/`bodyPr`).
2. Explicit `c:spPr` / `c:txPr` on the chart node, which win over the style part for that element.

`bodyPr` / `defRPr` on a style entry supply text layout and character defaults when the chart node lacks its own `c:txPr`.