---
id: "ecma/supporting-ml-drawing"
title: "Supporting ML: DrawingML overview (ECMA-376 Part 1 §8.7.1)"
format: "OOXML"
elements: ["DrawingML","shape","picture","table","chart","theme","diagram"]
facts: ["ecma.supportingMl.drawing.purpose","ecma.supportingMl.drawing.locationAndAppearance","ecma.supportingMl.drawing.elementFamilies","ecma.supportingMl.drawing.shapeDefinition","ecma.supportingMl.drawing.pictureDefinition","ecma.supportingMl.drawing.tableDefinition","ecma.supportingMl.drawing.rootSignalsPresence","ecma.supportingMl.drawing.chartRole","ecma.supportingMl.drawing.chartVisualGoal","ecma.supportingMl.drawing.themeRole","ecma.supportingMl.drawing.diagramOverview","ecma.supportingMl.drawing.diagramDataPart","ecma.supportingMl.drawing.diagramLayoutPart","ecma.supportingMl.drawing.diagramColorsPart","ecma.supportingMl.drawing.diagramStylesPart","ecma.supportingMl.drawing.diagramFourPartModel","ecma.supportingMl.drawing.hostEmbedding","ecma.supportingMl.drawing.annexLPointer","ecma.supportingMl.drawing.informativeSection","ecma.supportingMl.drawing.chartVsShapePipeline"]
tests: ["corpus/pptx/p01-title-body-slide.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# Supporting ML: DrawingML

**What a viewer does with it:** locate DrawingML parts and inline fragments, then render shapes, pictures, tables, charts, themes, and four-part diagrams consistently across Word, Excel, and PowerPoint hosts.

## Shared drawing language

DrawingML is a **supporting markup language** used wherever host vocabularies need portable graphics. It specifies placement and appearance for drawing content stored in dedicated parts or embedded under host wrappers.

## Element families

**Shapes** are geometric figures. **Pictures** are images on the page surface. **DrawingML tables** are row-and-column grids that may contain text in cells—these are not the same as native word-processor body tables.

The **root** of a DrawingML fragment marks that a drawing exists at the embedding point.

## Charts and themes

**Charts** use DrawingML for framing while the chart part root carries plot semantics. Charts aim to make data trends visible (pie, bar, line, and similar styles).

The package **theme** names color schemes, fonts, and effects that drawings, charts, diagrams, and text can reference for a unified visual design.

## Diagram four-part model

A **diagram** is built from four cooperating parts:

| Part role | Responsibility |
|-----------|----------------|
| Data | Individual items (often text lines, sometimes images) |
| Layout | Arrangement of data and shapes |
| Colors | Per-shape color assignments |
| Styles | Mapping shapes onto theme slots |

All four parts must be resolved through relationships before the diagram can render completely.

## Pipeline hints

Inline shapes and pictures render from the embedded DrawingML tree. **Charts** also require opening the separate chart part when a graphic frame hosts chart content.

Clause **8.7** is informative; validate element names and content types against the normative DrawingML chapters in Part 1. Annex L expands the supporting-language introduction.