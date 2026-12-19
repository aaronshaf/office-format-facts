---
id: "dml/oi29500-core-colors"
title: "DrawingML core colors, locks, graphic data, outlines, and style references: MS-OI29500 notes (Part 1 §20.1.2.2, §20.1.2.3)"
format: "Office Open XML DrawingML shared properties (build flags, non-visual properties, locks, graphic data, outlines, style references, color transforms)"
elements: ["bldChart","bldDgm","cNvCxnSpPr","cNvGraphicFramePr","cNvGrpSpPr","cxnSpLocks","picLocks","spLocks","grpSpLocks","graphicFrameLocks","dgm","endCxn","stCxn","ext","graphicData","ln","style","alpha","alphaMod","alphaOff","blue","blueMod","blueOff","green","greenMod","greenOff","hslClr","hue","hueMod","hueOff","lum","lumMod","lumOff","prstClr","red","redMod","redOff","sat","satMod","satOff","shade","sysClr","tint"]
facts: ["dml.oi29500CoreColors.buildAttributesAreIndicators","dml.oi29500CoreColors.nonVisualPropsAllDocumentKinds","dml.oi29500CoreColors.lockGroupSharedAcrossObjects","dml.oi29500CoreColors.cxnSpLocksIgnoredAttributes","dml.oi29500CoreColors.picLocksIgnoredAttributes","dml.oi29500CoreColors.spLocksIgnoredAttributes","dml.oi29500CoreColors.grpSpLocksGroupScope","dml.oi29500CoreColors.graphicFrameAspectLockOnTypedSize","dml.oi29500CoreColors.graphicFrameNoMoveNoResizeIgnored","dml.oi29500CoreColors.graphicFrameNoSelectTarget","dml.oi29500CoreColors.dgmBldStepShapesOnly","dml.oi29500CoreColors.connectionIdIdxAllConnections","dml.oi29500CoreColors.extUriRequired","dml.oi29500CoreColors.graphicDataUriRequired","dml.oi29500CoreColors.graphicDataUriDispatch","dml.oi29500CoreColors.lnAlignCapDefaults","dml.oi29500CoreColors.lnHeadTailCapIgnoredInRPr","dml.oi29500CoreColors.lnWidthZeroIsHairline","dml.oi29500CoreColors.lnFillDefaultSolid","dml.oi29500CoreColors.lnChartStyleDataPointOverride","dml.oi29500CoreColors.styleFontRefScope","dml.oi29500CoreColors.stylePrecedenceOverSpPr","dml.oi29500CoreColors.percentLiteralReadBothWriteThousandths","dml.oi29500CoreColors.lumSatChildOverridesAttribute","dml.oi29500CoreColors.lumOffSatOffUnsupported","dml.oi29500CoreColors.prstClrValRequired","dml.oi29500CoreColors.sysClrLastClrPersistence"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# DrawingML core colors, locks, and shared shape properties

**What a viewer does with it:** read build and non-visual flags the way Office does, apply lock attributes per object type with Office's ignore rules, resolve graphic data by namespace, default outline values where Office does, let style references lose to explicit properties, and accept both spellings of color-modifier percentages.

## Build flags and non-visual properties

bldChart and the bldDgm attributes are indicators that describe an existing build; they do not start one. The cNvCxnSpPr, cNvGraphicFramePr, and cNvGrpSpPr elements are honored in presentations, spreadsheets, and word-processing documents, not only on slides.

dgm/bldStep supports only build steps that animate individual diagram shapes. Animating the whole diagram as a single object is not supported.

## Locks

One locking attribute group is shared by connectors, shapes, pictures, and other graphic objects. Office then ignores some attributes per type:

- cxnSpLocks ignores noChangeShapeType, noEditPoints, and noRot.
- picLocks ignores noChangeArrowheads, noChangeShapeType, noEditPoints, and noRot. PowerPoint also ignores noAdjustHandles on pictures; Word also ignores noMove and noResize.
- spLocks ignores noChangeArrowheads and noRot. PowerPoint also ignores noAdjustHandles, and noChangeShapeType when a shape is converted to a freeform.
- grpSpLocks applies to group shapes, not connection shapes.

For graphicFrameLocks, noChangeAspect is honored only when the size is typed in; a direct drag ignores it. noMove and noResize have no effect on a graphic frame. noSelect blocks selection of the frame itself.

## Connections and graphic data

endCxn and stCxn id and idx apply to every connection, not just the last one. ext and graphicData both require a uri attribute.

graphicData chooses its payload by uri namespace:

| Namespace (described by name) | Root element | Spec reference |
|---|---|---|
| DrawingML table | tbl | Part 1 §21.1.3.13 |
| DrawingML diagram | relIds | Part 1 §21.4.2.22 |
| DrawingML chart | chart | Part 1 §21.2.2.26 |
| DrawingML picture | pic | Part 1 §20.2.2.5 |
| Compatibility drawing | legacyDrawing | Part 4 §17.2.2.1 |
| Locked canvas | lockedCanvas | Part 1 §20.3.2.1 |
| Presentation OLE | oleObj | Part 1 §19.3.2.4 |

## Outlines

When algn is omitted on ln, Office centers the line; when cap is omitted, Office uses flat caps. tailEnd, headEnd, and cap are ignored when ln sits inside text run properties. A line width that is omitted or zero draws a one-device-unit hairline, unless the line fill is noFill, in which case no line is drawn. A missing line-fill choice means solid fill.

In one chart-style case, a data-point outline that is omitted is taken from the dataPointLine outline instead. The case requires complex data-point formatting, such as a pattern or gradient fill, glow, shadow, 3-D, or dashing, in a chart part that uses the chartex relationship.

## Style references

style/fontRef applies to sp elements only; pic and cxnSp ignore it. Explicit spPr values override the lnRef, effectRef, fillRef, and fontRef references. On sp, txBody font properties override fontRef.

## Color transforms

Office reads a color modifier percentage in either of two spellings: a number with a trailing percent sign, or an integer in thousandths of a percent. It writes only the integer form. This covers the ST_PositiveFixedPercentage transforms (alpha, alphaMod, alphaOff, the red, green, and blue families, hslClr, hue, lum, and shade and tint) and the ST_Percentage transforms (sat, satMod, satOff).

lum and sat as child elements override the same value set as a parent attribute, which can produce odd colors. lumOff and satOff are not supported by Office and may produce unexpected color.

prstClr requires val. sysClr may carry an optional lastClr value, which holds the RGB value of the last system color resolved.

## Viewer checklist

- Treat bld and the bldDgm attributes as descriptions, not controllers.
- Apply lock attributes per object type, with the listed ignores.
- Read graphicData by uri namespace; keep unknown namespaces as opaque data.
- Default ln algn to ctr and cap to flat; treat a missing width as a hairline.
- Let explicit spPr and txBody values beat style references.
- Accept both percent spellings for color transforms; write thousandths.
- Do not apply lumOff or satOff; Office does not support them.
