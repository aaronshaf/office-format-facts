---
id: "dml/odrawxml-part-structures-security"
title: "Office drawing extension structures: chart style, ink, pictures, diagrams, math, spreadsheet and Word drawing wrappers, and security notes (MS-ODRAWXML §3–§4)"
format: "DrawingML extension structures across charts, ink, pictures, SmartArt, equations, spreadsheet drawings, and Word drawings (MS-ODRAWXML)"
elements: ["AlternateContent","Choice","Fallback","style","contentPart","nvContentPartPr","pic","blip","extLst","ext","imgProps","imgLayer","imgEffect","drawing","spTree","relIds","graphicData","wgp","wpc","txbx","linkedTxbx","oMathPara","oMath","cameraTool","compatExt","recolorImg"]
facts: ["dml.odrawxml.chartStyleWrapper","dml.odrawxml.chartStyleValueOffset","dml.odrawxml.inkContentPartTree","dml.odrawxml.inkRecognitionAlternatives","dml.odrawxml.presentationContentPartReference","dml.odrawxml.alternateContentRequiresPrefix","dml.odrawxml.pictureImageLayerStructure","dml.odrawxml.pictureArtisticEffectVocabulary","dml.odrawxml.diagramDrawingSpTree","dml.odrawxml.diagramRecolorFlag","dml.odrawxml.mathAlternateEquation","dml.odrawxml.spreadsheetCameraTool","dml.odrawxml.spreadsheetLegacyObjectWrapper","dml.odrawxml.wordGroupedGraphicalObjects","dml.odrawxml.wordCanvasContainer","dml.odrawxml.wordLinkedTextStory","dml.odrawxml.securityConsiderations","dml.odrawxml.securityFields"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# Office drawing extension structures and security notes

**What a reader does with it:** MS-ODRAWXML §3 shows how the drawing extensions are embedded in larger documents. Most of the patterns are compatibility wrappers: a reader that understands an extension takes the choice branch, and any other reader takes the fallback. The rest are containers (canvases, groups, diagram trees) and a few value mappings. Section 4 has no security requirements or fields. The companion page `dml/command-monikers-changes` covers the change-tracking namespace in §2.29.

## Compatibility wrappers (§3.1.1, §3.2, §3.5)

`dml.odrawxml.alternateContentRequiresPrefix` is the rule that ties the examples together. Each extension branch names, in its `Requires` attribute, the prefix it depends on, and that prefix must be declared on the choice element. Every example in this section pairs that branch with a standard-markup fallback. Chart style, slide content parts, and equations all follow this pattern, so a reader should decide which branch to take by checking whether it understands the required prefix.

`dml.odrawxml.chartStyleWrapper` applies the pattern to chart style. The choice branch carries the extended style element, and the fallback carries the standard one.

`dml.odrawxml.chartStyleValueOffset` gives the number mapping. The extended value is the standard value plus 100. The example uses a standard value of 2 and an extended value of 102. A reader that recovers a base style from an extended one subtracts 100.

## Ink and content parts (§3.2)

`dml.odrawxml.inkContentPartTree` describes the ink content part. Its definitions hold an ink source with three channels, a set of resolution properties, a timestamp, and brushes. Strokes are grouped into a trace group hierarchy of writing region, paragraph, line, and ink word. Each trace group carries an annotation with a bounding box. The trace elements refer to a context and a brush by fragment identifier and hold their sample points as text.

`dml.odrawxml.inkRecognitionAlternatives` covers the recognition output attached to the ink word group. It is a one-of list of candidate interpretations, each with a language tag, a confidence value, and a literal string. The example has five candidates, the first with confidence 1 and the rest with 0.5. Recognition is generated at runtime, so the traces remain the content of record and the text is a ranked guess. Show the highest-confidence candidate when presenting text.

`dml.odrawxml.presentationContentPartReference` shows how a slide refers to an ink part. The choice branch holds a content part element with a relationship identifier, non-visual properties, and a transform. The fallback holds an ordinary picture whose blip refers to a rendered image of the ink. The example gives both branches the same shape id and name.

## Pictures (§3.3)

`dml.odrawxml.pictureImageLayerStructure` describes how a picture stores its original and its processed form. The blip's embed attribute refers to the bitmap that is displayed. An extension entry, keyed by a GUID URI, holds an image properties element, and that element's image layer refers to the original source image in JPEG XR. Linked blips have no embedded layer, and metafile blips have no JPEG XR layer.

`dml.odrawxml.pictureArtisticEffectVocabulary` lists the effects that can be applied in the image layer. Each effect sits in its own wrapper. The artistic line drawing takes a transparency and a pencil size. Sharpen and soften takes an amount. Color temperature takes a temperature value. Saturation takes a saturation value. Brightness and contrast takes two values. The example lists the effects in one fixed sequence, and a writer that rewrites the layer should keep that sequence intact.

## Diagrams (§3.4.1, §3.4.2)

`dml.odrawxml.diagramDrawingSpTree` shows the cached drawing of a SmartArt diagram. The root sits in the 2008 diagram drawing namespace. Its tree holds a non-visual group properties element, a group properties element, and one shape element for each rendered piece. Each shape element carries a GUID model identifier.

`dml.odrawxml.diagramRecolorFlag` shows where the image recolor setting lives. The data model's extension list has two entries. One is keyed by the 2008 diagram namespace and gives the relationship to the drawing part and a minimum version label. The other is keyed by a GUID and holds the 2010 diagram recolor element. When its value is 1, the images in the diagram take their colors from the active color scheme and theme.

## Equations (§3.5)

`dml.odrawxml.mathAlternateEquation` shows how an equation is carried in a shape. The choice branch requires the 2010 drawing extension prefix and holds a text paragraph. That paragraph contains an extension math element, which wraps a display math paragraph. The math object sits inside it, and its run sets the math font as the typeface. The fallback is a shape whose fill is a picture of the equation. A reader without equation support shows the picture.

## Spreadsheet drawings (§3.6.1, §3.6.2)

`dml.odrawxml.spreadsheetCameraTool` describes a camera tool, which is a picture linked to a cell range. The picture's non-visual properties carry an extension holding the camera tool element. Its cell range attribute uses A1 notation, not R1C1, and its spid attribute names the legacy shape the picture is tied to.

`dml.odrawxml.spreadsheetLegacyObjectWrapper` describes a shape that stands in for a legacy VML object. The non-visual properties carry a compatibility extension whose spid names the legacy object. The example shows the wrapper hidden, with empty macro and text link attributes. The wrapper is an ordinary shape element, and the spid is the only link to the legacy object.

## Word drawings (§3.7.1, §3.7.2)

`dml.odrawxml.wordGroupedGraphicalObjects` shows a SmartArt diagram grouped with a picture. The outer graphic data uses the group URI, and its group holds a picture and a graphic frame. The frame's graphic data uses the diagram URI and a relIds element. That element has four relationship attributes, dm, lo, qs, and cs, which point at the data, layout, quick style, and color parts. Those parts should be found through the relationships rather than by filename.

`dml.odrawxml.wordCanvasContainer` describes the drawing canvas. The outer graphic data uses the canvas URI, and the canvas holds an optional background element and a whole element, followed by shapes and groups. The background and whole elements describe the canvas itself, so they are not drawable children.

`dml.odrawxml.wordLinkedTextStory` shows two linked text boxes. The source box has an identifier and a text content story. The linked box refers back to that identifier and carries a sequence number. Both boxes show the same story, and the sequence number gives the order of the linked boxes.

## Security (§4.1, §4.2)

`dml.odrawxml.securityConsiderations` records that the specification gives no security considerations for implementers. Embedded images, ink, and diagram parts are still untrusted markup and media, and a reader should handle them with the usual caution.

`dml.odrawxml.securityFields` records that the index of security fields is empty. No field in this specification is marked as security-sensitive.
