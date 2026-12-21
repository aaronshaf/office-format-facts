---
id: "odf/style-families"
title: "ODF style families (ODF 1.4 Part 3 §16.2, §16.30–§16.45)"
format: "ODF 1.4 Schema"
elements: ["style:style"]
facts: ["odf.styleFam.familyAttributeMap","odf.styleFam.textAndRuby","odf.styleFam.paragraphAndSection","odf.styleFam.tableFamilies","odf.styleFam.graphicAndPresentation","odf.styleFam.drawingPageBackground","odf.styleFam.chartTwoInheritanceModels","odf.styleFam.parentChainResolution","odf.styleFam.viewerGuidance"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# ODF style families

**What a viewer does with it:** read the `style:family` attribute on each `style:style` first, and let that value decide which property groups apply to the style and which inheritance search a formatting lookup must follow. One resolver keyed by family can serve text, table, drawing, and chart code paths.

## Concepts

Every named style in ODF is a `style:style` element. Its `style:family` attribute places it in one of thirteen families. The family determines what the style describes (characters, paragraphs, a table cell, a shape, a chart element, and so on) and therefore which property groups are meaningful on it. A style only needs to carry the property groups it uses; a missing group is normal and is not an error.

Lookups are two-dimensional. First, the family says where a style may be applied and which containment rule governs it. Second, the parent chain (`style:parent-style-name`) supplies values that the applied style does not set. Family-specific containment rules, such as a paragraph inside a table cell or a paragraph inside a shape, add a third layer of fallback after the chain is exhausted.

## Family table

| `style:family` | Describes | Property groups and scope |
|----------------|-----------|---------------------------|
| `text` | Character-level text formatting | Text properties on character runs and inline spans |
| `paragraph` | Paragraph formatting | Paragraph properties and text properties applied to the paragraph's characters |
| `section` | Section formatting | Section properties, a permitted child of `style:style` |
| `ruby` | Ruby annotation formatting | Ruby properties, applied to ruby annotation text |
| `table` | Whole-table formatting | Table-level formatting |
| `table-column` | Table column formatting | Column-level formatting |
| `table-row` | Table row formatting | Row-level formatting |
| `table-cell` | Table cell formatting | Table cell properties, plus paragraph and text properties for paragraphs inside the cell |
| `graphic` | Drawing object formatting | Graphic properties, plus paragraph and text properties for paragraphs inside the object |
| `presentation` | Presentation object formatting | Graphic properties, plus paragraph and text properties for paragraphs inside the object |
| `drawing-page` | Drawing page formatting, including page background | Background formatting for the page |
| `chart` | Chart element formatting | Chart formatting, plus optional paragraph and text properties for paragraphs inside chart elements |

## Inheritance notes

- **Character text.** A `text` style applies to character runs and inline spans. When a run has no explicit text style, the lookup moves outward to the paragraph that contains it, and the paragraph style's text properties supply the fallback.
- **Paragraph text as fallback.** A paragraph style's text properties apply to the paragraph's characters, but any descendant text style overrides them. Check the run's own text style before the paragraph's text properties.
- **Ruby.** A `ruby` style is a separate and narrow case. It formats ruby annotation text only and does not take part in the general text lookup for ordinary runs.
- **Table cells.** Paragraph and text properties in a `table-cell` style are defaults for the paragraphs inside the cell. A paragraph that names its own paragraph style replaces that default.
- **Shapes.** Both `graphic` and `presentation` styles feed the text inside a shape, and both follow the same paragraph rule: a shape's paragraphs fall back to the shape style only when they name no paragraph style of their own.
- **Drawing pages.** A `drawing-page` background replaces the background of the assigned master page. It does not replace shapes placed on that master page.
- **Charts.** Chart styles use two models that must not be treated as interchangeable. The first is the ordinary `style:parent-style-name` chain. The second is an element hierarchy inside the chart. For a data point, an attribute missing from the point's style is looked up on its series, then on the plot area. Only after that walk should the viewer fall back to the style parent chain.
- **Parent chain order.** Use the value from the applied style if it is present. Otherwise take the value from the named parent and keep climbing until a value is found or a style with no parent is reached. Family-specific defaults apply only when the whole chain yields nothing.

## Gotchas

- **Do not decide a property is unset too early.** Build the complete parent chain before concluding that no value exists. Family defaults come last.
- **Do not skip the family check.** Read `style:family` before reading any property group. The same property group name can have different meaning or scope depending on the family.
- **Explicit paragraph styles beat container defaults.** A paragraph inside a cell or shape uses the container style's paragraph and text properties only when it names no paragraph style itself.
- **Chart lookups are not a single chain.** Walking only the parent chain misses the data-point, series, and plot-area fallback that chart styles rely on.
- **Background order matters when painting.** For a drawing page, apply the page background first, then draw the master-page shapes on top of it.
- **Absence is not an error.** A style that lacks a property group is valid. Treat a missing group as "no contribution" rather than as malformed input.
