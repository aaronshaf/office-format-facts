---
id: "dml/oi29500-simple-types"
title: "DrawingML simple types: MS-OI29500 notes (Part 1 §20.1.10)"
format: "Office Open XML DrawingML simple types (percentages, coordinates, presets, text enumerations)"
elements: ["ST_BevelPresetType", "ST_BlipCompression", "ST_CompoundLine", "ST_Coordinate", "ST_PositiveCoordinate", "ST_Coordinate32", "ST_DrawingElementId", "ST_FixedPercentage", "ST_Percentage", "ST_PositiveFixedPercentage", "ST_PositivePercentage", "ST_TextFontScalePercentOrPercentString", "ST_TextSpacingPercentOrPercentString", "ST_LightRigDirection", "ST_LightRigType", "ST_LineEndLength", "ST_LineWidth", "ST_PathFillMode", "ST_PenAlignment", "ST_PresetColorVal", "ST_PresetMaterialType", "ST_ShapeID", "ST_ShapeType", "ST_TextShapeType", "ST_TextAnchoringType", "ST_TextAutonumberScheme", "ST_TextCapsType", "ST_TextNonNegativePoint", "ST_TextPoint", "ST_TextSpacingPoint", "ST_TextUnderlineType", "ST_TextWrappingType"]
facts: ["dml.oi29500SimpleTypes.bevelPresetCoordinateSpaceAndAxisScaling", "dml.oi29500SimpleTypes.bevelPresetProfileCurves", "dml.oi29500SimpleTypes.blipCompressionHqprintUnsupported", "dml.oi29500SimpleTypes.compoundLineApplicableTargets", "dml.oi29500SimpleTypes.coordinateSigned32BoundsWordPowerPoint", "dml.oi29500SimpleTypes.coordinateReadUnitsWriteBareEmu", "dml.oi29500SimpleTypes.drawingElementIdSigned32", "dml.oi29500SimpleTypes.percentageSimpleTypesThousandthsSerialization", "dml.oi29500SimpleTypes.lightRigDirectionPreviewSetup", "dml.oi29500SimpleTypes.lightRigTypeLegacyRigParameters", "dml.oi29500SimpleTypes.lineEndLengthDistinctSizes", "dml.oi29500SimpleTypes.lineWidthZeroDeviceHairline", "dml.oi29500SimpleTypes.pathFillModeBlendFactors", "dml.oi29500SimpleTypes.penAlignmentObjectScope", "dml.oi29500SimpleTypes.presetColorTransparentWhiteRgb", "dml.oi29500SimpleTypes.presetMaterialLegacyMatteFresnelZero", "dml.oi29500SimpleTypes.presetMaterialShadingParameters", "dml.oi29500SimpleTypes.shapeIdMaxLengthAndLexicalPattern", "dml.oi29500SimpleTypes.shapeIdClusterAllocationAndPersistence", "dml.oi29500SimpleTypes.presetGuidesWd3AndHd3OneThird", "dml.oi29500SimpleTypes.textAnchoringDistAndJustRejected", "dml.oi29500SimpleTypes.textAutonumberChineseTypeAAndTypeC", "dml.oi29500SimpleTypes.textCapsDisplayTransformSemantics", "dml.oi29500SimpleTypes.textPointTypesHundredthPointMeasure", "dml.oi29500SimpleTypes.textPointReadUnitsWriteBareHundredths", "dml.oi29500SimpleTypes.textShapeCircleAndDeflateTopNormative", "dml.oi29500SimpleTypes.textUnderlineWordsFallbackToSingle", "dml.oi29500SimpleTypes.textWrappingNoneWordContainerBound"]
tests: []
written_from: "facts JSON only; prose derived from structured viewer-relevance statements and checked with the similarity gate"
---

# DrawingML simple types

**What a viewer does with it:** apply the Office-specific ranges, defaults, and deviations recorded below when reading and rendering these DrawingML constructs.

## Implementer notes

- Normalize each bevel profile's x span to fill bevelHeight while scaling y linearly by bevelWidth from the face edge inward.
- Tessellate 3D bevel meshes from these 12 unit-square Bezier and line profiles starting at [0, 0].
- Do not rely on distinct hqprint image-compression handling; Office leaves that mode unimplemented.
- Support ST_CompoundLine double and triple stroke styles on shape outlines, glyph outlines, and text underlines alike.
- Keep EMU coordinates within 32-bit signed integer bounds when targeting Word or PowerPoint compatibility.
- Parse both unit-suffixed lengths and bare EMU integers for ST_Coordinate and ST_Coordinate32, and serialize bare EMU integers.
- Treat ST_DrawingElementId values above 2147483647 as outside Office's signed 32-bit ID domain.
- Accept both '%'-suffixed literals and bare 1/1000-percent integers across DrawingML percentage simple types, while emitting bare integers.
- Match Office direction-picker thumbnails using the flood light rig paired with perspectiveContrastingRightFacing camera.
- Evaluate legacyFlat1..4, legacyNormal1..4, and legacyHarsh1..4 light rigs from these key, fill, and ambient parameters, omitting specular lighting on fill lights.
- Render sm, med, and lg line-end decorations at three distinct lengths rather than collapsing sm and med.
- Draw zero-width ST_LineWidth strokes as a 1-device-unit hairline rather than suppressing the stroke.
- Blend path fills toward black or white using 0.4 for darken/lighten and 50/255 (~0.1960, not 0.2) for darkenLess/lightenLess.
- Apply ST_PenAlignment stroke alignment (ctr vs in) across shapes and graphic objects, not just inside text bodies.
- Accept the extra preset color token 'transparent', map its RGB channels to (255, 255, 255), and preserve it on round-trip save.
- Use 0 rather than -4 for the diffuse Fresnel term on legacyMatte 3D surfaces.
- Drive 3D surface shading from Office's per-material RGBA coefficients, specular powers, Blinn flags, Fresnel terms, and metal flags.
- Cap ST_ShapeID strings at 255 characters, disallow NCR markup, and parse the _x0000_[c]<num> prefix and numeric range 1..268435456.
- Start shape IDs at 1025 in 1024-ID clusters scoped to a single worksheet, slide, document body, or Word header, without assuming saved files retain loaded IDs.
- Bind preset geometry guide constants wd3 and hd3 to one-third of shape width and one-third of shape height.
- Avoid emitting dist or just on ST_TextAnchoringType; Office forbids both tokens.
- Format ea1ChsPlain and ea1ChtPlain bullets with positional 十 under TypeA and per-digit numerals with 〇 for zero under TypeC.
- Implement small, all, and none as non-destructive display-time casing transforms, with small rendering small-caps rather than lowercase.
- Scale ST_TextNonNegativePoint, ST_TextPoint, and ST_TextSpacingPoint integers by 1/100 pt across all spacing and layout uses.
- Accept unit-suffixed lengths as well as bare 0.01-point integers when reading ST_TextPoint, and write only bare integers.
- Support textCircle (circular warp) and textDeflateTop (top-edge downward arch warp) as valid normative text-warp presets.
- Render ST_TextUnderlineType='words' as a continuous single underline instead of skipping inter-word spaces.
- In Word, bound wrap='none' shape text at the anchor's parent container width and size surrounding boxes around the resulting text.
