---
id: "opentype/math-base-layout"
title: "OpenType MATH constants and glyph construction, BASE baselines, JSTF justification, and advanced GSUB/GPOS/GDEF layout"
format: "shared"
elements: ["MATH","MathConstants","MathGlyphInfo","MathItalicsCorrectionInfo","MathTopAccentAttachment","ExtendedShapeCoverage","MathKernInfo","MathVariants","MathGlyphConstruction","MathGlyphVariantRecord","GlyphAssembly","GlyphPartRecord","BASE","HorizAxis","VertAxis","BaseValues","MinMax","FeatMinMaxRecord","JSTF","JstfPriority","LookupFlag","GDEF","MarkGlyphSetsTable","LigatureCaretList","CaretValue","GPOS","ValueRecord","Anchor","CursivePos","MarkLigPos","GSUB","ScriptList","LangSys","FeatureList"]
facts: ["opentype.math.tableHeaderAndConstants","opentype.math.scriptShiftAndGapConstants","opentype.math.fractionRadicalAccentConstants","opentype.math.glyphInfoItalicAccentCoverage","opentype.math.kernInfoFourCorners","opentype.math.variantConstructions","opentype.math.glyphAssemblyParts","opentype.base.baselineTablesAndTags","opentype.base.defaultBaselineAndMinMax","opentype.jstf.extendersAndPriority","opentype.layout.lookupFlagBits","opentype.gdef.markSetsAndCaretList","opentype.gpos.valueRecordAndAnchorFormats","opentype.gpos.cursiveAndMarkLigatureAnchors","opentype.gsub.scriptLangFeatureResolution","opentype.mathBaseLayout.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OpenType MATH constants and glyph construction, BASE baselines, JSTF justification, and advanced GSUB/GPOS/GDEF layout

**What a viewer does with it:** reads the `MATH` constants to place scripts, fractions, radicals, accents, and limits; grows delimiters from size-stepped variants and assemblies; aligns scripts on `BASE` baselines; justifies Arabic-style lines with `JSTF`; and applies the finer `LookupFlag`, `GDEF`, and anchor rules that shaping depends on.

## MATH header and constants

The `MATH` table opens with a version and three offsets: `MathConstants`, `MathGlyphInfo`, and `MathVariants`. A zero offset marks a sub-table as absent. Constants that depend on size are `MathValueRecord` entries, a value plus an optional device-table offset for ppem-specific adjustment.

Script-scale percentages (`scriptPercentScaleDown` and `scriptScriptPercentScaleDown`) size first- and second-level scripts relative to the parent.

Script placement uses shift, gap, and drop minima. `subscriptShiftDown`, `subscriptTopMax`, and `subscriptBaselineDropMin` govern subscripts. `superscriptShiftUp` has a cramped variant, and `superscriptBottomMin`, `superscriptBaselineDropMax`, `subSuperscriptGapMin`, and `superscriptBottomMaxWithSubscript` keep combined scripts apart. `spaceAfterScript` adds trailing space.

Limits and stacks use `upperLimitGapMin`, `upperLimitBaselineRiseMin`, `lowerLimitGapMin`, `lowerLimitBaselineDropMin`, `stackGapMin`, and `stackDisplayStyleGapMin`, with display-style variants where the constants differ between text and display styles.

`axisHeight` is the math axis that fraction bars and operators center on. Fractions use `fractionRuleThickness`, numerator and denominator shifts (each with a display-style value), and minimum gaps to the bar. Radicals use `radicalVerticalGap` and its display-style counterpart, `radicalRuleThickness`, `radicalExtraAscender`, and `radicalDegreeBottomRaisePercent`. Accents use `accentBaseHeight` and `flattenedAccentBaseHeight`. `delimiterSubFormulaMinHeight` is the smallest height a delimiter must reach around a sub-formula.

## MathGlyphInfo

Three per-glyph tables refine placement. `MathItalicsCorrectionInfo` supplies a trailing correction for slanted glyphs before scripts or limits. `MathTopAccentAttachment` gives the horizontal anchor for an accent placed above a glyph. `ExtendedShapeCoverage` names extended shapes such as stretchy delimiters and radicals.

`MathKernInfo` gives four corners (top-right, top-left, bottom-right, bottom-left). Each corner is a staircase: a sorted `correctionHeight` array and a `kernValue` array with one more entry than heights. The kern applied is the band that the query height falls into.

## MathVariants: variants and assemblies

`minConnectorOverlap` is the least overlap that adjacent built-up parts must share. Vertical and horizontal coverage tables select growing glyphs. Each `MathGlyphConstruction` lists `MathGlyphVariantRecord` entries (a glyph ID and an advance measurement) from smallest to largest; a viewer chooses the first variant large enough. When none is large enough, a `GlyphAssembly` builds the glyph from parts.

`GlyphAssembly` carries an italic correction and an ordered list of `GlyphPartRecord` entries. Each part gives its glyph ID, `startConnectorLength`, `endConnectorLength`, and `fullAdvance`. Part flags with `EXTENDER_FLAG` (0x0001) mark extenders, which may repeat to reach the requested length. Non-extender parts appear once. Adjacent parts overlap by the smaller connector length, never less than `minConnectorOverlap`.

## BASE baselines

`BASE` has a horizontal axis table (`HorizAxis`) for line-direction baselines and a vertical one (`VertAxis`) for vertical writing. Each axis has a baseline tag list and per-script records. The standard tags are `romn`, `ideo`, `idtp`, `icfb`, `icft`, `hang`, and `math`.

Each script names a `defaultBaselineIndex` into that tag list, and aligns its glyphs on that baseline before applying the stored `BaseCoord` offsets. `MinMax` records give default minimum and maximum extents per language system, and `FeatMinMaxRecord` entries override them for a named feature tag while that feature is active.

## JSTF justification

`JSTF` stores justification data per script and language system, separately from the GSUB and GPOS feature lists. A language system can list extender glyphs, such as the Arabic kashida, that stretch to absorb extra width.

`JstfPriority` entries are applied in ascending order. Each has a shrinkage group (enable and disable lists for GSUB and GPOS lookups, plus a maximum) and an extension group with the same shape. The justifier enables the listed lookups stage by stage until the line fits.

## LookupFlag, GDEF mark sets, and caret positions

`LookupFlag` bits control which glyphs a lookup visits. `RIGHT_TO_LEFT` (0x0001) scans right to left. `IGNORE_BASE_GLYPHS` (0x0002), `IGNORE_LIGATURES` (0x0004), and `IGNORE_MARKS` (0x0008) skip those classes. `USE_MARK_FILTERING_SET` (0x0010) restricts marks to a named set, and the high byte `MARK_ATTACHMENT_TYPE_MASK` (0xFF00) restricts them to one attachment class.

`GDEF` provides `MarkGlyphSetsTable`, the coverage sets that mark filtering set indices refer to. Its `LigatureCaretList` holds `CaretValue` records for each ligature caret, in one of three forms: a coordinate, a contour point index, or a coordinate with a device adjustment.

## GPOS value records and anchors

A `ValueRecord` has only the fields whose `valueFormat` bits are set, in ascending bit order. The bits cover X and Y placement, X and Y advance, and a device-table offset for each. An `Anchor` comes in three formats: coordinates only; coordinates plus an anchor point index that snaps to an outline point; and coordinates plus device tables.

Cursive positioning gives each glyph an entry and an exit anchor, so consecutive glyphs join along the baseline. Mark-to-ligature attachment stores a `ComponentRecord` per ligature component, each with one anchor per mark class, so a mark attaches to the component it covers.

## GSUB script, language, and feature resolution

A shaper looks up the requested script in `ScriptList` and falls back to the `DFLT` record when nothing matches. Within a script it uses the requested language system, or the script default. A `LangSys` may name a `requiredFeatureIndex` that is always applied; the value 0xFFFF means none. Its `featureIndices` select entries in `FeatureList`, whose lookups then run in lookup order.

## Viewer checklist

- Read the `MATH` offsets first; a zero offset means the sub-table is absent. Apply `MathValueRecord` device adjustments at the rendering size.
- Place scripts, limits, and fraction halves using the shift, gap, and drop minima before falling back to script-scale percentages.
- Build delimiters and radicals from `MathGlyphConstruction` variants chosen by advance, then from `GlyphAssembly` parts, repeating `EXTENDER_FLAG` parts to the requested length.
- Align scripts on the `BASE` `defaultBaselineIndex`, apply `MinMax` extents per feature, and use `JSTF` extenders and priority lists when justifying Arabic-style lines.
- Honor `LookupFlag` mask bits, mark filtering sets, and mark attachment classes when matching lookups; use `CaretList` for ligature caret geometry.
- Resolve `ScriptList` with the `DFLT` fallback and apply `requiredFeatureIndex` first; anchor cursive and mark-to-ligature attachments by component and mark class.
