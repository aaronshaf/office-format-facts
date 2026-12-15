---
id: "odf/presentation-media-tables-effects"
title: "ODF Impress media fallbacks, fills, Fontwork, table templates, and text-box layout"
format: "ODF Impress (ODP)"
elements: ["draw:frame","draw:plugin","draw:object-ole","fo:clip","draw:gradient","draw:opacity","draw:shadow","dr3d:scene","draw:custom-shape","draw:text-path","table:template-name","draw:textarea-vertical-align","style:tab-stops","draw:glue-point","draw:layer-set"]
facts: ["odf.impress.imageClipAndColorMode","odf.impress.pluginObjectFallbackFrame","odf.impress.drawFillAndOpacityGradients","odf.impress.shadowsAndDr3dScenes","odf.impress.customShapeAndFontworkTextPath","odf.impress.tableTemplateFlags","odf.impress.textareaAlignAndPadding","odf.impress.writingModeVerticalText","odf.impress.tabStopsAndHangingBullets","odf.impress.captionAndMeasureShapes","odf.impress.gluePoints","odf.impress.layerSetAndMasterObjects","odf.impressMediaVisuals.viewer"]
tests: ["corpus/odp/p01-title-body-slide.odp", "corpus/odp/p03-shapes-group-table.odp", "corpus/odp/p04-theme-colors-gradients.odp", "corpus/odp/p06-hidden-hf-bullets.odp", "corpus/odp/p08-connectors-lines-arrows.odp", "corpus/odp/p09-fmtscheme-sysclr-geom.odp"]
written_from: "facts only (no spec text in writer context)"
---

# ODF Impress media fallbacks, fills, Fontwork, table templates, and text-box layout

**What a viewer does with it:** select supported children inside multi-child `draw:frame` containers (falling back to `draw:image` for plugins and OLE objects), apply `fo:clip` image cropping and separate `draw:gradient`/`draw:opacity` fills, resolve `table:table-template` flags, and honor `draw:textarea-vertical-align`, `fo:padding`, `draw:glue-point`, and `draw:layer-set` visibility.

## Images, media fallbacks, fills, shadows, and Fontwork

- **Image cropping & adjustments**: `fo:clip="rect(top right bottom left)"` crops by physical length; `draw:color-mode`, `draw:luminance`, `draw:contrast`, `draw:gamma`, and `draw:image-opacity` adjust appearance.
- **Multi-child `draw:frame` fallbacks**: `draw:plugin` (audio/video), `draw:object`, and `draw:object-ole` are followed by a static `draw:image` fallback inside the same `draw:frame`.
- **Fills, shadows & 3D**: `draw:fill` selects `none`, `solid`, `gradient`, `hatch`, or `bitmap`, paired with an independent `draw:opacity` transparency gradient; `draw:shadow` offsets shadows; `dr3d:scene` defines 3D shapes.
- **Custom shapes & Fontwork**: `draw:custom-shape`/`draw:enhanced-geometry` evaluates `draw:equation` + `draw:modifiers` + `draw:enhanced-path`, and `draw:text-path="true"` curves Fontwork text along the geometry.

## Tables, text boxes, callouts, glue points, and layers

- **Table templates**: `table:table` inside `draw:frame` uses `table:template-name` plus six boolean flags (`use-first-row-styles`, `use-last-row-styles`, `use-first-column-styles`, `use-last-column-styles`, `use-banding-rows-styles`, `use-banding-columns-styles`).
- **Text-box alignment, tabs & vertical text**: `draw:textarea-vertical-align`, `draw:textarea-horizontal-align`, `fo:padding`, `style:writing-mode`, `style:tab-stops`, and negative `fo:text-indent` control text layout.
- **Callouts, glue points & layers**: `draw:caption`, `draw:measure`, `draw:glue-point` (0..3 built-in, 4+ custom), and `draw:layer-set` (`layout`, `background`, `backgroundobjects`, `controls`, `measurelines`) complete slide geometry.

## Viewer checklist

- Select the first supported child inside multi-child `draw:frame` (falling back to `draw:image` for plugins and OLE objects).
- Combine `draw:gradient` with `draw:opacity-name` when rendering translucent ODF fills.
- Map `table:use-first-row-styles` and banding flags onto `table:table-template` definitions.
- Respect `fo:clip` length crops, `draw:textarea-vertical-align`, and `draw:layer` display flags.
