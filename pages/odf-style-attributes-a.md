---
id: "odf/style-attributes-a"
title: "ODF style attributes A (ODF 1.4 Part 3 §19.465–§19.512)"
format: "ODF 1.4 Schema"
elements: ["style:style","style:default-style","style:map","style:master-page","style:page-layout","style:handout-master","style:presentation-page-layout","style:font-face","style:tab-stop","style:drop-cap","style:footnote-sep","style:column-sep","style:background-image","style:header","style:header-first","style:header-left","style:footer","style:footer-first","style:footer-left","chart:legend","presentation:notes","presentation:date-time-decl","text:list-style","text:outline-style","text:index-entry-tab-stop"]
facts: ["odf.styleAttributesA.identityHierarchyAndFamilies","odf.styleAttributesA.conditionalStyleMaps","odf.styleAttributesA.dataStyleBindings","odf.styleAttributesA.paragraphOutlineListAndMasterBindings","odf.styleAttributesA.pageLayoutUsageAndHeaderFooterDisplay","odf.styleAttributesA.fontFaceDescriptors","odf.styleAttributesA.tabStopsAndLeaders","odf.styleAttributesA.positionAndBackgroundFilter","odf.styleAttributesA.footnoteColumnSeparatorsAndDropCaps","odf.styleAttributesA.numberingFormatSyncAndAffixes","odf.styleAttributesA.chartLegendExpansion","odf.styleAttributesA.viewerGuidance"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording"
---

# ODF style attributes A (style:adjustment–style:position)

**What a viewer does with it:** resolve style identity and inheritance trees, evaluate conditional style maps, bind data styles and master pages, pick page-layout binding edges and header/footer visibility, match font descriptors, render tab leaders, background placements, separator rules, and drop caps, and sequence numbering counters.

## Concepts

Part 3 §19.465–§19.512 covers the first half of the `style:*` attribute namespace. Several attributes change type or behavior based on their enclosing element—most notably `style:name` (typed as `styleName` on style definitions versus `string` on font declarations) and `style:position` (alignment keywords on background images versus lengths on tab stops).

## Style identity, families, and inheritance

`style:name` identifies 14 `styleName` definition hosts (layout/style containers, list/outline/number-list definitions, and the seven `number:*` data styles) plus `style:font-face` as a plain `string`. For `style:style`, uniqueness holds per `(style:family, style:name)` tuple inside each container (`office:styles`, `office:automatic-styles`, `office:master-styles`), while `style:master-page` names remain document-unique. Automatic style generators should keep `content.xml` names separate from `styles.xml` automatic and common names.

| Attribute | Hosts | Notes |
| --- | --- | --- |
| `style:family` | `style:style`, `style:default-style` | 12 families (`paragraph`, `text`, `section`, `ruby`, `table`, `table-column`, `table-row`, `table-cell`, `graphic`, `presentation`, `drawing-page`, `chart`) |
| `style:display-name` | 11 named style/list/data hosts | UI label; falls back to `style:name` when absent |
| `style:parent-style-name` | `style:style` | Non-automatic ancestor; omitted falls back to matching `style:default-style` |
| `style:next-style-name` | `style:master-page`, paragraph `style:style` | Following page or paragraph style; defaults to self |
| `style:auto-update` | `style:style` | Boolean (default `false`); propagates object edits back into common styles when `true` |
| `style:class` | `style:style` | Free-form UI grouping string with no layout effect |

## Conditional style maps and data-style bindings

On `style:map`, `style:condition` takes an optional namespace prefix followed by `:` and a predicate expression (defaulting to OpenFormula 1.2 when unprefixed). Consumers skip any map whose condition is unrecognized. Paragraph predicates match structural contexts (`footnote()`, `endnote()`, `header()`, `footer()`, `section()`, `table()`, `table-header()`, `list-level()=n`, `outline-level()=n`); cell predicates evaluate relational comparisons, inclusive range checks, and `is-true-formula(...)` with Table 17 host-dependent properties; data-style maps compare `value()` against numeric or Boolean literals. When a cell map embeds a formula, `style:base-cell-address` anchors relative cell offsets. `style:apply-style-name` must point to an existing non-automatic style of the same element kind and matching `style:family`.

`style:data-style-name` links formatting definitions across 21 elements: `style:style` (table cells and charts), `presentation:date-time-decl`, 12 unconditional temporal/formula/metadata text fields, and 7 value-type-gated fields (`text:expression`, `text:user-defined`, `text:user-field-get`, `text:user-field-input`, `text:variable-get`, `text:variable-input`, `text:variable-set`) that require it for non-`string` values and forbid it for `string` values. `style:percentage-data-style-name` on `style:style` pairs with `chart:data-label-number` in `percentage` or `value-and-percentage` mode.

## Paragraph outline, list, master-page, and page-layout controls

On `style:style`, `style:default-outline-level` acts only as an interactive editing cue when assigning a paragraph style (passive rendering leaves existing `<text:p>` and `<text:h>` untouched), and `""` stops inheritance. `style:list-style-name` provides a fallback list definition when enclosing `<text:list>` elements carry none (`""` blocks parent inheritance). `style:list-level` is valid strictly on paragraph-family styles with a non-empty `style:list-style-name` and acts as an advisory level upon style assignment. `style:master-page-name` inserts a page break and applies the named master page on paragraph and table styles, except it is ignored on paragraphs inside tables.

`style:page-layout-name` connects `style:master-page`, `style:handout-master`, and `presentation:notes` to a `style:page-layout`. `style:page-usage` (`all`, `left`, `right`, `mirrored`; default `all`) filters side-specific headers/footers and determines the physical binding edge against `style:writing-mode` (RTL modes `rl-tb`, `tb-rl`, `rl`, `tb` versus LTR for all others). `style:display` (default `true`) toggles visibility on the six `style:header*` and `style:footer*` slots.

## Font-face descriptors and chart legend expansion

Four `style:font-face` attributes assist matching and substitution: `style:font-adornments` (style trait string such as bold or italic), `style:font-charset` (`x-symbol` for non-Unicode glyph sets, XML 1.0 §4.3.3 Unicode encoding labels, others deprecated), `style:font-family-generic` (`roman`, `swiss`, `modern`, `decorative`, `script`, `system`), and `style:font-pitch` (`fixed` or `variable`).

On `chart:legend`, `style:legend-expansion` picks `balanced`, `high`, `wide`, or `custom`; in `custom` mode, `style:legend-expansion-aspect-ratio` (`double`) sets the width-to-height proportion.

## Tab stops, leaders, and polymorphic style:position

- `style:char` (`style:tab-stop`) sets the alignment delimiter for `char`-type tab stops.
- `style:leader-char` (`text:index-entry-tab-stop`) picks the repeated glyph for index-entry tabs.
- `style:leader-type` (`none`, `single`, `double`), `style:leader-style` (8 CSS3-Text stroke patterns), `style:leader-width` (`auto`, `bold`, `thin`/`normal`/`medium`/`thick`, or numeric/percent/length), and `style:leader-color` (`font-color` or explicit color) control drawn leaders on `style:tab-stop`.
- `style:leader-text` (default space `U+0020`) sets a textual leader and takes priority when paired with `style:leader-style`; `style:leader-text-style` formats textual leaders only (common enclosing styles may reference common text styles only, while automatic enclosing styles may cite either).
- `style:filter-name` stores an implementation-specific image loader filter name on `style:background-image`.
- `style:position` takes 1 or 2 alignment keywords (horizontal + vertical in either order; omitted axis defaults to `center`; attribute default `center`) on `style:background-image`, but takes a `length` offset on `style:tab-stop` and `text:index-entry-tab-stop`. Inside index-source containers, `text:relative-tab-stop-position` switches the origin between left margin and left indent; on `text:index-entry-tab-stop`, `style:position` is required for `style:type="left"` and disallowed otherwise.

## Separators, drop caps, and numbering sequences

- **`style:footnote-sep`**: `style:adjustment` (`left`, `center`, `right`; default `left`), `style:distance-before-sep` and `style:distance-after-sep` (`length`), `style:line-style` (`none` or 7 implementation-defined strokes), and `style:color`.
- **`style:column-sep`**: `style:color` (default `#000000`) and `style:height` (`0%`–`100%`, default `100%`).
- **`style:drop-cap`**: `style:lines` (default `1`, which disables drop caps), `style:length` (`word` or `positiveInteger`, default `1`), and `style:distance` (default `0cm`).
- **Numbering**: `style:num-format` (`1`, `a`, `A`, `i`, `I`, custom string, or empty to suppress) and `style:num-letter-sync` (`false` yields `aa, ab, ..., ba`, while `true` yields `aa, bb, ..., aaa`) apply across 15 list, outline, note, line-numbering, page/sequence/database, and document-count elements. `style:num-prefix` and `style:num-suffix` wrap numeric counters or `text:bullet-char` on four list/outline/note elements and concatenate directly into an XSLT `format` string when free of Unicode letter and number categories.

## Viewer checklist

- Key `style:style` entries by `(style:family, style:name)` per container, walk `style:parent-style-name` to `style:default-style`, and isolate `style:font-face` names as strings.
- Skip unrecognized `style:map` conditions, resolve relative formula offsets from `style:base-cell-address`, and require non-automatic matching `style:apply-style-name` targets.
- Enforce `style:data-style-name` omission on `string`-typed variable and expression fields.
- Keep `style:default-outline-level` and `style:list-level` as editing hints, stop list inheritance on `""`, and ignore `style:master-page-name` inside tables.
- Filter headers/footers and derive physical binding edges from `style:page-usage` plus `style:writing-mode`, hiding slots with `style:display=false`.
- Switch `style:position` parsing between keyword alignment and tab lengths, giving `style:leader-text` priority over `style:leader-style`.
- Disable drop caps when `style:lines=1`, apply `style:num-letter-sync` overflow rules, and hide numbers when `style:num-format` is empty or omitted.
