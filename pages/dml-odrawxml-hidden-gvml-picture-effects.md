---
id: "dml/odrawxml-hidden-gvml-picture-effects"
title: "OOXML DrawingML Office Extensions: Hidden Effect Stores, GVML Content Parts, and Picture Effect Ranges"
format: "OOXML DrawingML (Office extensions)"
elements: ["a14:hiddenEffects","a14:hiddenFill","a14:hiddenLine","a14:hiddenScene3d","a14:hiddenSp3d","a14:cameraTool","a14:compatExt","a14:cpLocks","a14:contentPart","a14:nvContentPartPr","a14:cNvContentPartPr","a14:isCanvas","a14:imgProps","a14:imgLayer","a:srgbClr","a:blip","grpSp"]
facts: ["dml.odrawxml.hiddenEffects","dml.odrawxml.hiddenFill","dml.odrawxml.hiddenLine","dml.odrawxml.hiddenScene3d","dml.odrawxml.hiddenSp3d","dml.odrawxml.legacySpreadsheetColorIndex","dml.odrawxml.cameraToolType","dml.odrawxml.compatExtType","dml.odrawxml.contentPartLockingType","dml.odrawxml.gvmlContentPartType","dml.odrawxml.gvmlContentPartNonVisual","dml.odrawxml.isGvmlCanvasType","dml.odrawxml.nonVisualInkContentPartType","dml.odrawxml.photoType","dml.odrawxml.pictureBackgroundRemoval","dml.odrawxml.artisticEffectParamRanges","dml.odrawxml.colorTemperatureRange","dml.odrawxml.legacySpreadsheetColorIndexRange","dml.odrawxml.saturationAmountRange"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# OOXML DrawingML Office Extensions: Hidden Effect Stores, GVML Content Parts, and Picture Effect Ranges

**What a viewer does with it:** keep switched-off effect, fill, line, and 3-D stores aside for restoration without painting them; treat `cameraTool` and `compatExt` as a pair joined by their encoded `spid`; honor GVML content-part references and canvas flags; rebuild layered pictures from their originals; and clamp picture-effect and color parameters to their declared spans.

## Hidden-property stores

Five extension elements keep a shape's previous formatting while the matching feature is turned off. `hiddenEffects` holds an effect list, `hiddenFill` a fill choice, `hiddenLine` an outline, `hiddenScene3d` a 3-D camera and light rig, and `hiddenSp3d` bevel, depth, and material. Each is meaningful only while its feature is hidden and is ignored while the feature is visible. A viewer should render the live property when the feature is on, and when it is off, paint nothing from the hidden store. The store stays in the model so the user can re-enable the original formatting unchanged. For the 3-D pair, a flat projection is used whenever the 3-D scene is hidden, and bevel, depth, and material are dropped while 3-D shape effects are off.

## GVML content parts, canvases, camera tool, and compatibility

A content part is a positioned object whose payload lives in an internal part of the package. Its `r:id` must resolve to an internal customXml relationship, and its optional `xfrm` gives placement. The optional `bwMode` changes only how the part is rendered, not the stored colors. If the referenced part is in a format the viewer does not understand, the whole object is skipped and the rest of the file continues to render. Its non-visual block carries a name and description plus ink lock and comment flags, none of which change appearance. Ink parts use `isComment` to separate comment ink from annotation ink. The `cpLocks` restrictions (no group, select, rotate, aspect change, move, resize, edit points, adjust handles, arrowhead change, or shape-type change) are advisory and apply only to editing controls.

A group shape carrying the canvas extension with `val` set to true is a word-processing drawing canvas and should follow canvas layout and clipping rules. The camera tool is a live view of an A1-notation range in `cellRange`, with R1C1 not permitted. Its `spid` defaults to `"0"`, meaning no legacy shape is linked. Any other value names a legacy object that must be removed so only one camera appears. `compatExt` uses the same encoded shape-id form without a default, and that id is what lets a viewer match the legacy object. The encoding starts with a fixed underscore-x-zero-zero-zero-zero prefix followed by the letter `s` and a decimal id from 1025 to 268435456, with no character-reference escapes. Ids come in blocks of 1024, and every id in one block must belong to a single worksheet.

## Picture effects and layered pictures

A picture with layered effects stores each layer as an `imgLayer` under `imgProps` on the blip. Each layer names an original picture and lists its effects in application order, so the displayed bitmap is rebuilt by starting from each original and applying those effects in sequence. The blip's own embedded image is the fallback when `imgProps` is absent or cannot be handled. Background removal is described by a marquee rectangle whose edges are percentages of picture width and height, plus zero or more foreground and background marks, each a line segment in the same percentage space. Pixels near foreground strokes are kept, pixels near background strokes are removed, and the decision is limited to the marquee. Every coordinate must be scaled to the picture's current size.

## Parameter spans and color indexes

Artistic-effect parameters are integers with effect-specific ceilings: 0 to 4 for chalk sketch, 0 to 6 for cutout, 0 to 10 for a group that includes glow, light screen, paint brush, photocopy, plastic wrap, and watercolor sponge, and 0 to 100 for a larger group that includes blur, mosaic, glass, marker, and texturizer. Out-of-range input should be clamped rather than extrapolated. Color temperature is an integer in kelvin between 1500 and 11500, and should be clamped to that span before any white-point shift is computed. Saturation is an integer in thousandths of a percent from 0 to 400000, where 100000 means unchanged, so it converts to a multiplier from 0 to 4.0 before use.

Inside a SpreadsheetML workbook, an `a:srgbClr` may carry a legacy spreadsheet color index attribute, an integer from 0 to 80. When present, it selects a color from the workbook's indexed palette and overrides the RGB value on that element. An index outside the span has no valid color and falls back to the RGB value. Elsewhere, the attribute is ignored and the RGB value is used. Its namespace prefix must be listed as ignorable so consumers that do not understand it skip it cleanly.
