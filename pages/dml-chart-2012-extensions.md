---
id: "dml/chart-2012-extensions"
title: "Drawing 2012 chart extensions (c15, MS-ODRAWXML §2.2, §2.6)"
format: "ooxml"
facts: ["dml.chart15.namespace","dml.chart15.extensionHosting","dml.chart15.filteredSeriesElements","dml.chart15.filteredTitles","dml.chart15.categoryFilterExceptions","dml.chart15.formulaReferenceTriplet","dml.chart15.autoCat","dml.chart15.datalabelsRange","dml.chart15.dlblFieldTable","dml.chart15.datalabelsGroupExtensions","dml.chart15.datalabelPointExtensions","dml.chart15.pivotSource","dml.chart15.pivotAxisNumFmt","dml.chart15.filterExceptionBubble3D","dml.chart15.seriesSidecarPayload","dml.chart15.layoutManualLayoutSubsets","dml.chart15.filteredSerContent"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# Drawing 2012 chart extensions (`c15`)

**What a viewer does with it:** under each `c:extLst/c:ext`, branch on the extension URI token, parse `office/drawing/2012/chart` children, and merge sidecar metadata for filtering, formulas, pivot linkage, and datalabels without dropping unknown `c:ext` nodes.

## How extensions attach

MS-ODRAWXML integrates chart extensions through ISO `c:extLst` / `c:ext` pairs and Markup Compatibility (`Ignorable`, `AlternateContent`) per §2.2. Two URI tokens dominate chart editing features:

- **Filtering bucket** `{02D57815-91ED-43cb-92C2-25804820EDAC}` — filtered series wrappers, formula sidecars, category filter exceptions, datalabel ranges, filtered titles.
- **Datalabel bucket** `{CE6537A1-D6FC-4f65-9D91-7224C49458BB}` — leader lines, layout, shape props, composite label fields, save-only labels.

`c:chartSpace` carries additional tokens for pivot source/options, axis `numFmt`, `autoCat` on string caches, and related chart-space features (see §2.2.1).

## Filtered series and titles

Plot-area chart types host `filteredAreaSeries`, `filteredBarSeries`, `filteredBubbleSeries`, `filteredLineSeries`, `filteredPieSeries`, `filteredRadarSeries`, `filteredScatterSeries`, and `filteredSurfaceSeries`. Each wrapper holds exactly one `c:ser` of the matching ISO series type representing a series hidden interactively but kept for round-trip.

Per-series `extLst` entries under the filtering token may also store:

- `filteredSeriesTitle` / `filteredCategoryTitle` with captured `c:tx` or `c:cat` when titles were auto-generated or filtered away.
- `categoryFilterExceptions` lists — each entry requires `sqref` (single absolute A1 cell) plus optional per-point `spPr`, `explosion`, `invertIfNegative`, `bubble3D`, `marker`, or embedded `dLbl`.
- `datalabelsRange` pointing at an external label range.

Do not render `filtered*` `ser` payloads as live series; use them to restore hidden content.

## Formula sidecars on data references

On `c:numRef`, `c:strRef`, and `c:multiLvlStrRef` extension lists:

| Element | Role |
|---------|------|
| `fullRef` | entire range including filtered and visible cells |
| `formulaRef` | visible subset shown in UI for filtered data |
| `levelRef` | active hierarchical label level for an axis or series title |

All carry `sqref` without a leading `=`; producers may rewrite references after sheet moves even when the `ext` is unrecognized.

`autoCat` on `c:strLit` marks auto-generated category captions when a series contains filtered points.

## Pivot linkage

`pivotSource` on `c:chartSpace` (`c:CT_PivotSource`) must exist only for charts backed by a non-worksheet pivot. Axis-level `numFmt` (`c:CT_NumFmt` under `c15:numFmt`) is valid only when the same chart already exposes `pivotSource` in `chartSpace` extensions.

## Datalabel extensions

**Series / group (`c:dLbls` token):** `showLeaderLines` + `leaderLines` control connector styling; `showDataLabelsRange` pulls values from `datalabelsRange` as the first text field; `tx` sets the default label string; `dlblFieldTable` maps GUID-identified rich-text fields to formulas (with optional `dlblFieldTableCache`); `layout` and `spPr` adjust geometry — for `dLbls`, only `manualLayout` `x`, `y`, `w`, `h` matter.

**Point (`c:dLbl` token):** `xForSave` marks labels merged into the series default on load; per-point `showDataLabelsRange`, `layout` (only `w`/`h`), `spPr`, and `dlblFieldTable` refine individual indices.

`CT_SeriesDataLabelsRange` stores formula `f` plus optional `dlblRangeCache` (`c:CT_StrData`) aligned to datalabel order.

## Validation notes

Every `CT_Filtered*Ser` complex type must wrap a single inner `ser` whose tag matches the wrapper kind. Mismatched pairs indicate a corrupt filter snapshot.