---
id: "dml/oi29500-spreadsheet-drawing"
title: "SpreadsheetML drawing shapes, pictures, and anchors: MS-OI29500 notes (Part 1 §20.5)"
format: "Office Open XML SpreadsheetML drawing parts (anchored shapes, connectors, pictures, graphic frames, groups, and their text and style properties)"
elements: ["blipFill","cNvPr","cNvSpPr","col","colOff","cxnSp","ext","from","graphicFrame","grpSpPr","pic","pos","row","rowOff","sp","spPr","style","to","txBody","xfrm"]
facts: ["dml.oi29500SpreadsheetDrawing.crossReferencedFillAndExtentNotes","dml.oi29500SpreadsheetDrawing.cNvPrHlinkHoverUnsupported","dml.oi29500SpreadsheetDrawing.cNvSpPrDescribesAnyShape","dml.oi29500SpreadsheetDrawing.colMaximumIndex","dml.oi29500SpreadsheetDrawing.rowMaximumCount","dml.oi29500SpreadsheetDrawing.colOffRowOffDrawingCutoff","dml.oi29500SpreadsheetDrawing.macroAttributeNameReferenceGrammar","dml.oi29500SpreadsheetDrawing.fromToCornerOrdering","dml.oi29500SpreadsheetDrawing.grpSpPrBwModeScope","dml.oi29500SpreadsheetDrawing.spPrBwModeUnsupported","dml.oi29500SpreadsheetDrawing.spTextlinkCellReference","dml.oi29500SpreadsheetDrawing.styleShapePropertiesPrecedence","dml.oi29500SpreadsheetDrawing.txBodyOverridesFontRef","dml.oi29500SpreadsheetDrawing.fontRefAppliesToSpOnly","dml.oi29500SpreadsheetDrawing.graphicFrameXfrmFlipRotUnsupported","dml.oi29500SpreadsheetDrawing.graphicFrameXfrmExtOffOnlyInGroup","dml.oi29500SpreadsheetDrawing.txBodyListStyleFallback"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# SpreadsheetML drawing shapes, pictures, and anchors

**What a viewer does with it:** lay out and style drawing objects on Excel sheets, applying Excel's grid limits, anchor corner rules, and precedence between style and explicit properties, and ignoring the attributes Excel drops.

## Fills, extents, and cross-references

The `blipFill` and `ext` notes defer to the matching DrawingML notes (Part 1 §21.3.2.2(a) and §21.3.2.10(a)), and the `pos` note points at the shared `chOff` note (Part 1 §20.1.7.2(b)). This set does not restate them.

## Non-visual properties

`cNvPr` may carry an `hlinkHover` child in the schema, but Excel does not support it, so drop it. The standard implies that `cNvSpPr` describes only connection shapes; Office and the schema use it for every shape's non-visual properties.

## Grid limits and offsets

Column anchors are unbounded in the standard, but Excel caps them at 16383 columns. Row anchors are likewise unbounded in the standard, and Office caps them at 1048575 rows. For `colOff` and `rowOff`, the standard accepts values up to 27273042316900, but Office does not draw the shape when an offset exceeds 20454781742437. Parse the schema range, then skip rendering beyond the Office cutoff.

## Anchor corners

The standard leaves the relationship between the `from` and `to` corners open. Excel requires the starting top and left values to be no larger than the ending bottom and right values, and a shape that breaks that rule is not rendered.

## Macro attributes

On `cxnSp`, `graphicFrame`, `pic`, and `sp`, the `macro` attribute is a plain string in the schema. Office requires it to follow the name-reference grammar of the SpreadsheetML defined-name rules (Part 1 §18.17.2.5), with a length between 0 and 256 characters.

## Black-and-white mode

`bwMode` appears on `grpSpPr` and `spPr` in the standard, but Excel and Word do not support it on either element. In Office, a group's `bwMode` is applied to its child shapes, which the standard does not describe. Office also reads the attribute as a hint for how the object should look when the application is in its black-and-white display mode, rather than as an always-on monochrome switch. For `spPr`, Office applies the element to ordinary shapes, connectors, and pictures.

## Text links

`sp/@textlink` must reference a cell or a cell range. Office only uses the first cell of a range, so a single cell is the intended form. Excel also makes `txBody` mandatory whenever `textlink` is set, even though the schema leaves it optional.

## Style precedence and font references

The standard allows the same formatting to appear in `style` and `spPr`. In Office, the parent `spPr` values override the `lnRef`, `effectRef`, `fillRef`, and `fontRef` components of `style`. Similarly, properties in `txBody` override matching `fontRef` defaults on `sp`. The standard describes `fontRef` as applying to `pic`, `cxnSp`, and `sp`, but Office ignores it on `pic` and `cxnSp`.

## Graphic frame transforms

On a graphic frame, Excel ignores `flipH`, `flipV`, and `rot` in `xfrm`, and does not write loaded values back on save. The child `ext` and `off` elements matter only when the frame sits inside a group; for a top-level frame, Excel writes zero for both.

## Text list styles

For paragraphs in `txBody`, a paragraph's own list style applies first. If none is set, the `lstStyle` definitions are used. If neither is present, the text falls back to the current text style.

## Viewer checklist

- Drop `cNvPr/hlinkHover`, and treat `cNvSpPr` as the descriptor for any shape.
- Cap columns at 16383 and rows at 1048575, and skip drawing offsets above 20454781742437.
- Reject `from`/`to` pairs whose start corner lies past the end corner, as Excel does.
- Validate `macro` values against the name-reference grammar and a 256-character cap.
- Ignore `bwMode` on `grpSpPr` and `spPr` in Excel, but propagate group-level `bwMode` to children when targeting Office.
- Require `txBody` whenever `textlink` is set, and use the first cell of the reference.
- Let explicit `spPr` values override `style`, let `txBody` override `fontRef`, and ignore `fontRef` on `pic` and `cxnSp`.
- Ignore flips and rotation on graphic frames, and read frame `ext`/`off` only inside groups.
- Resolve list formatting as paragraph, then `lstStyle`, then the current text style.
