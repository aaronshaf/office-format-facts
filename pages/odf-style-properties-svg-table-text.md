---
id: "odf/style-properties-svg-table-text"
title: "ODF style properties: SVG geometry, table borders and alignment, text anchoring and animation, list labels, and chart axes (ODF 1.4 Part 3 §20.412.2, §20.413–§20.442)"
format: "ODF 1.4 Schema"
elements: ["style:graphic-properties","style:list-level-properties","style:table-properties","style:paragraph-properties","style:chart-properties","style:text-properties","style:section-properties","style:page-layout-properties"]
facts: ["odf.styleSvgTableTextProperties.hostMap","odf.styleSvgTableTextProperties.svgAndTableLayoutDisplay","odf.styleSvgTableTextProperties.textAnchoringAndPageBinding","odf.styleSvgTableTextProperties.textAnimationProperties","odf.styleSvgTableTextProperties.conditionalTextDisplay","odf.styleSvgTableTextProperties.lineNumberingColumnsAndTabStopOrigin","odf.styleSvgTableTextProperties.listLevelPositionAndLabelMetrics","odf.styleSvgTableTextProperties.chartAxisWrapAndTicks","odf.styleSvgTableTextProperties.graphicOverlapDecorativeAndPageGutter","odf.styleSvgTableTextProperties.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF style properties: SVG geometry, table borders and alignment, text anchoring and animation, list labels, and chart axes (svg:y–table:tab-color)

**What a viewer does with it:** handle the remaining 31 style-property clauses in ODF 1.4 Part 3 (§20.412.2 and §20.413–§20.442) — bullet vertical offset and default frame width, table alignment, border model, visibility and sheet-tab tint, Table 25 shape anchoring, marquee text animation, conditional text hiding, line numbering, column balance polarity, default-style tab-stop origin, legacy versus alignment-based list label metrics, chart axis wrapping and tick spacing, overlap prevention, decorative graphics, and binding-edge page gutters.

## Concepts

Thirty clauses belong to a single host element: 12 on `style:graphic-properties`, four each on `style:list-level-properties` and `style:table-properties`, three each on `style:paragraph-properties` and `style:chart-properties`, two on `style:text-properties`, and one each on `style:section-properties` and `style:page-layout-properties`. One additional subclause (`svg:y`, §20.412.2) targets `style:list-level-properties` alongside its `style:graphic-properties` counterpart (§20.412.1).

## SVG geometry and table alignment, border model, visibility, and tab color

On `style:list-level-properties`, `svg:y` (§20.412.2, `coordinate`) sets the vertical offset of a list bullet image. On `style:graphic-properties`, `svg:width` (§20.413, `length`) supplies the default width for newly created frames using that graphic style (cross-referencing §19.575).

Four keys target `style:table-properties`: `table:align` (§20.414) places a table `left`, `center`, `right`, or across `margins` (viewers without `margins` support may treat it as `left`). `table:border-model` (§20.415) selects `collapsing` (adjacent unequal borders resolve to the wider stroke divided evenly between both cells) or `separating` (each border renders inside its declaring cell). Column widths and row heights in ODF include borders and padding, so inner content areas shrink while all column widths sum to total table width. `table:display` (§20.416, `boolean`) shows or hides the table, and `table:tab-color` (§20.442, `color`) tints a spreadsheet sheet tab (default viewer tint when omitted).

## Text-document shape anchoring

On `style:graphic-properties`, `text:anchor-page-number` (§20.417, `positiveInteger`) names a 1-based physical page for page-bound drawing objects inside text documents. `text:anchor-type` (§20.418, also an element attribute at §19.759) defines five Table 25 anchor bindings: `as-char` treats the shape inline like a glyph with no separate anchor point; `char` binds to the following character and sits immediately before it; `frame` binds to the enclosing text box containing the shape (such as an image); `paragraph` binds to its enclosing paragraph and sits at the start of that paragraph; and `page` binds to the 1-based physical page from `text:anchor-page-number` (placed directly under the document body's opening outside paragraphs and frames) or, when omitted, to the page holding the following character (placed inside a body paragraph outside headers, footers, footnotes, and text boxes).

## Graphic text animation

Seven `style:graphic-properties` attributes configure animated text inside shapes: `text:animation` (§20.419) chooses `none`, `scroll` (across from one edge to the other), `alternate` (back and forth), or `slide` (gliding in to the resting text spot and stopping). `text:animation-delay` (§20.420, `duration`) pauses before motion starts, `text:animation-direction` (§20.421) picks `left`, `right`, `up`, or `down`, `text:animation-repeat` (§20.422, `nonNegativeInteger`) counts cycles with `0` looping endlessly, `text:animation-steps` (§20.424, `length`) sets step displacement, and `text:animation-start-inside` (§20.423, `boolean`) plus `text:animation-stop-inside` (§20.425, `boolean`) toggle whether motion starts and halts inside the shape or just outside its bounding rectangle.

## Conditional text display, line numbering, column balance, and tab-stop origin

On `style:text-properties`, `text:condition` (§20.426) allows only `none` (marking text hidden under conditional evaluation), and `text:display` (§20.427) defaults to `true` (visible), hides unconditionally for `none`, or defers to `text:condition` when set to `condition`.

On `style:section-properties`, `text:dont-balance-text-columns` (§20.428, `boolean`) is notable for its polarity in ODF 1.4: despite the negated name, `true` requests even distribution across columns while `false` does not. On `style:paragraph-properties`, `text:number-lines` (§20.434, `boolean`) enables or disables line numbering, and `text:line-number` (§20.430, `nonNegativeInteger`) restarts the counter only when `text:number-lines` is `true` on the same element (otherwise it is ignored). `text:relative-tab-stop-position` (§20.440, `boolean`, default `true`) applies only inside a `paragraph`-family default style: `false` measures paragraph-style tab stops from the outer margin edge (`fo:margin` or `fo:margin-left`), while `true` measures them from the inner margin edge except list-style tab stops, which stay outer-edge relative. In right-to-left layouts, `fo:margin-left` controls the right margin and tab stops reference the right edge.

## List-level label positioning and spacing

Four keys reside on `style:list-level-properties`. `text:list-level-position-and-space-mode` (§20.431) defaults to `label-width-and-position`; selecting `label-alignment` delegates positioning to `style:list-level-label-alignment` (§17.20) with `fo:text-align` (§20.223) and zeroes the three legacy metrics below. Only when the mode is `label-width-and-position` or omitted (inside `text:list-level-style-*`) do consumers evaluate `text:space-before` (§20.435, `length`, added to paragraph left margin when positive), `text:min-label-width` (§20.433, `nonNegativeLength`, aligning the label with `fo:text-align` unless the actual label overflows that width), and `text:min-label-distance` (§20.432, `nonNegativeLength`, enlarging a too-small gap first by moving the label inside its minimum width box, then by shifting item text outward).

## Chart axis label wrapping and tick placement

Three keys live on `style:chart-properties`: `text:line-break` (§20.429, `boolean`) applies to chart styles attached to `chart:axis` (§11.9) and toggles word wrapping on axis tick labels; `chart:major-origin` (§20.436, `double`) fixes the coordinate of one major tick mark; and `chart:minor-logarithmic` (§20.437, `boolean`) spaces minor ticks evenly after logarithmic scaling when `true`, or before transformation when `false`.

## Frame overlap, decorative graphics, and binding-edge gutter

On `style:graphic-properties`, `draw:allow-overlap` (§20.438, `boolean`, default `true`) asks viewers to adjust layout (implementation-defined) to prevent graphic overlap when `false`, unless `style:wrap` evaluates to `run-through` on that object, in which case it is ignored. `draw:decorative` (§20.441, `boolean`, default `false`) flags purely ornamental objects that assistive technologies may omit. On `style:page-layout-properties`, `style:margin-gutter` (§20.439, `nonNegativeLength`, default `0`) reserves a binding-edge strip (paired with `style:page-usage`, §19.509) measured inward toward the text content area.

## Viewer checklist

- Route all 31 clauses in §20.412.2 and §20.413–§20.442 by host container, keeping list-level `svg:y` separate from graphic-properties `svg:y`.
- Size table columns and rows border-and-padding inclusively, split colliding unequal borders half-and-half under `collapsing`, allow `table:align="margins"` to fall back to `left`, and honor `table:display` and `table:tab-color`.
- Resolve Table 25 `text:anchor-type` bindings and treat `text:anchor-page-number` as a 1-based physical page index.
- Honor `text:animation` modes, loop endlessly when `text:animation-repeat` is `0`, and respect start-inside and stop-inside bounds.
- Hide text when `text:display` is `none`, or when `text:display` is `condition` and `text:condition` is `none`.
- Ignore `text:line-number` unless `text:number-lines` is `true` on the same `style:paragraph-properties` element.
- Apply `text:relative-tab-stop-position` only in `paragraph`-family default styles, keeping list-style tab stops outer-edge relative.
- Evaluate `text:space-before`, `text:min-label-width`, and `text:min-label-distance` (in two stages) only under omitted or `label-width-and-position` mode; zero them under `label-alignment`.
- Apply chart-style `text:line-break` strictly to `chart:axis` labels alongside `chart:major-origin` and `chart:minor-logarithmic`.
- Ignore `draw:allow-overlap` when `style:wrap` is `run-through`, skip `draw:decorative="true"` objects in accessibility trees, and reserve `style:margin-gutter` inward from the binding edge.
