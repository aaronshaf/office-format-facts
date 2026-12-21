---
id: "dml/oi29500-geometry-3d-media"
title: "DrawingML geometry, 3-D scene, transforms, and media: MS-OI29500 notes (Part 1 §20.1.3, §20.1.5, §20.1.7, §20.1.9)"
format: "Office Open XML DrawingML media references, 3-D scene elements, group transforms, and custom geometry"
elements: ["contentType", "track", "time", "anchor", "backdrop", "norm", "up", "h", "fov", "contourClr", "contourW", "extrusionClr", "extrusionH", "flatTx", "lightRig", "dir", "rot", "rig", "chExt", "chOff", "ext", "y", "off", "flipH", "flipV", "xfrm", "ahPolar", "ahXY", "fmla", "extrusionOk", "x", "rect"]
facts: ["dml.oi29500Geometry3dMedia.mediaFileContentTypeIgnoredNotPersisted", "dml.oi29500Geometry3dMedia.cdAudioStartEndTrackAndTimeSeconds", "dml.oi29500Geometry3dMedia.backdropAnchorOffsetsPlanarEffectsInFrustum", "dml.oi29500Geometry3dMedia.backdropUpAndNormNonCollinear", "dml.oi29500Geometry3dMedia.backdropNormAndUpNonZeroLength", "dml.oi29500Geometry3dMedia.bevelHeightReferencePlanes", "dml.oi29500Geometry3dMedia.cameraFovIgnoredOnOrthographicPresets", "dml.oi29500Geometry3dMedia.contourZeroWidthAndExtrusionEdgeStroke", "dml.oi29500Geometry3dMedia.sp3dDefaultContourAndExtrusionColors", "dml.oi29500Geometry3dMedia.flatTxRotatedGroupScopeAndBillboardPlane", "dml.oi29500Geometry3dMedia.lightRigGeneralSceneScopeAndRotPrecedence", "dml.oi29500Geometry3dMedia.lightRigPresetVectorToSceneMatrix", "dml.oi29500Geometry3dMedia.groupChildBoxTransformCenterAndScaleFactor", "dml.oi29500Geometry3dMedia.offsetYAxisCorrectionAndExtBoxOrigin", "dml.oi29500Geometry3dMedia.extGeometrySizingAndFallbackPivot", "dml.oi29500Geometry3dMedia.groupXfrmRotationUnitSixtyThousandths", "dml.oi29500Geometry3dMedia.individualXfrmShapeRotAndGraphicFrameIgnore", "dml.oi29500Geometry3dMedia.adjustHandleOmittedBoundPairDefaultsZero", "dml.oi29500Geometry3dMedia.shapeGuideModAndSqrtAbsEvaluation", "dml.oi29500Geometry3dMedia.shapeGuideTrigAngleUnitsAndAt2Origin", "dml.oi29500Geometry3dMedia.pathExtrusionOkOmittedDefaultsTrue", "dml.oi29500Geometry3dMedia.posAndPtAbsoluteEmuCoordinates", "dml.oi29500Geometry3dMedia.shapeTextRectRequiresXfrm"]
tests: []
written_from: "facts JSON only; prose derived from structured viewer-relevance statements and checked with the similarity gate"
---

# DrawingML geometry, 3-D scene, transforms, and media

**What a viewer does with it:** apply the Office-specific ranges, defaults, and deviations recorded below when reading and rendering these DrawingML constructs.

## Implementer notes

- Determine linked audio and video MIME types from package part or relationship metadata rather than @contentType, which Office ignores and strips on save.
- Interpret @track as the CD track index and @time in seconds on both st and end elements.
- Project 3D shadows, glows, and reflections onto the backdrop plane anchored at anchor whenever that plane lies within the camera frustum.
- Require backdrop up and norm vectors to be linearly independent (non-collinear) when constructing the backdrop basis.
- Reject zero-length norm or up vectors on backdrop elements.
- Measure bevelT height from the front/top extrusion face and bevelB height from the back/base extrusion face.
- Disregard camera/@fov whenever the active camera preset uses parallel/orthographic projection.
- Skip contour rendering when contourW is 0; otherwise stroke both the face boundary and extrusion silhouette edges with a solid line.
- Default omitted sp3d contourClr to black and omitted extrusionClr to the front-face fill, ignoring extrusionClr when extrusionH is 0.
- Apply flatTx only inside 3D-rotated groups, keeping the text unrotated on a view-perpendicular plane.
- Honor lightRig across all 3D scenes and let an explicit rot child override @dir.
- Transform tabulated preset lightRig direction vectors into 3D-scene coordinates by mapping [x, y, z] to [-y, -x, z].
- Pivot group transforms around the chOff+chExt rectangle and scale children by ext/chExt only when chExt is non-zero.
- Read @y on chOff and off along the vertical y-axis and pair off with ext to form the object's bounding rectangle.
- Use ext to size and center standard shape geometries, and retain its midpoint as the rotation/flip pivot when geometry coordinates ignore ext.
- Convert grouped-object xfrm/@rot in 1/60000-degree clockwise increments rather than 1/64000-degree.
- Apply xfrm/@rot clockwise on shapes, and ignore flipH, flipV, and rot when xfrm sits on a graphicFrame.
- When an ahPolar or ahXY adjust handle omits both min and max attributes of a bound pair, default those bounds to 0.
- Evaluate guide operator 'mod x y z' as the 3D Euclidean norm and wrap 'sqrt x' inputs in abs(x) so negative arguments do not fail.
- Feed/return 1/60000-degree angles in guide trig formulas and evaluate 'at2 x y' as two-argument atan2(y, x) returning 0 at (0, 0).
- Default omitted path/@extrusionOk to true so 3D extrusion remains enabled unless explicitly set false.
- Interpret x and y on pos and pt in absolute EMUs rather than as relative deltas along the path.
- Ignore custom-geometry shape text rectangles whenever the shape lacks a 2D transform (xfrm).
