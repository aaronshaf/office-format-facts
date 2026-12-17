---
id: "iwork/shared-tsd-tss-styles"
title: "iWork Shared Drawing (TSD), Stylesheets (TSS), and Annotation Persistence"
format: "iwork"
elements: ["TSD.DrawableArchive","TSD.GeometryArchive","TSD.ShapeArchive","TSD.ImageArchive","TSD.FillArchive","TSD.StrokeArchive","TSD.ShadowArchive","TSD.ExteriorTextWrapArchive","TSD.ConnectionLineArchive","TSS.StylesheetArchive","TSS.StyleArchive","TSS.PropertyMap","TSS.ThemeArchive","TSK.AnnotationAuthorArchive"]
facts: ["iwork.tsd.coordinateSystem72Dpi","iwork.tsd.geometryArchiveLayout","iwork.tsd.drawableHierarchyAndGroups","iwork.tsd.pathSourceVariants","iwork.tsd.fillArchiveTypes","iwork.tsd.strokeArchiveAndPattern","iwork.tsd.shadowAndReflection","iwork.tsd.imageArchiveAndMasking","iwork.tsd.tssStylesheetAndHierarchy","iwork.tsd.propertyMapSparseOverrides","iwork.tsd.exteriorTextWrap","iwork.tsd.connectionLinesAndAnchors","iwork.tsd.commentAndAnnotationStorage","iwork.tsd.themeAndPresetRegistry","iwork.tsd.zeroValuePropertyOverride","iwork.tsd.viewerChecklist"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# iWork Shared Drawing (TSD), Stylesheets (TSS), and Annotation Persistence

**What a viewer does with it:** interpret shared iWork drawing geometry in 72-DPI top-left points, resolve sparse `TSS` style inheritance chains against `ThemeArchive` presets, build vector outlines, fills, strokes, shadows, and clipped images across `TSD` drawables, and load shared annotation authors from `AnnotationAuthorStorage.iwa`.

## Coordinate space, geometry, and drawable hierarchy

Pages, Numbers, and Keynote share the `TSD` drawing layer, which places every drawable in a **72-DPI point** coordinate system with a top-left origin (`+X` right, `+Y` down). Each `TSD.GeometryArchive` encodes placement with `position` (`Point {x, y}`), `size` (`Size {width, height}`), a `flags` bitmask (horizontal flip, vertical flip, aspect-ratio lock, and inline status), and `angle` in floating-point degrees (counter-clockwise on screen depending on flip flags).

All visual elements—including `ShapeArchive`, `ImageArchive`, `MovieArchive`, `GroupArchive`, `ConnectionLineArchive`, `TST.TableInfoArchive`, and `TSCH.ChartDrawableArchive`—derive from `TSD.DrawableArchive`. That common base supplies `geometry`, a `parent` `TSP.Reference`, `locked`, `aspect_ratio_locked`, and `accessibility_description`. `GroupArchive` containers establish a local coordinate frame for their children, so readers compose parent and child transforms recursively.

## Vector shapes, fills, strokes, and effects

`TSD.ShapeArchive` selects geometry via five `PathSourceArchive` variants:

- `BezierPathSourceArchive` for explicit move, line, quadratic, cubic, and close segments.
- `ScalarPathSourceArchive` for scalar-driven primitives such as rounded rectangles, regular polygons, stars, and arrows.
- `PointPathSourceArchive` for point-parameterized shapes such as right/left arrows and stars.
- `CalloutPathSourceArchive` for speech bubbles with tail controls.
- `EditableBezierPathSourceArchive` for user-editable freeform paths.

`TSD.FillArchive` supports solid `Color` values (`0..1` floating-point `r, g, b, a` in `rgb`, `cmyk`, or `white` color models), `GradientArchive` (linear and radial stops on `0..1` with an orientation `angle`), and `ImageFillArchive` (placement techniques `tile`, `scale-to-fill`, `scale-to-fit`, `stretch`, and `original-size`, plus optional tint).

`TSD.StrokeArchive` pairs stroke `color`, `width` in points, `cap` (`butt`, `round`, `square`), `join` (`miter`, `round`, `bevel`), and `miter_limit` with `StrokePatternArchive` (solid/dashed/none plus a float dash array and phase) and `LineEndArchive` (path-based arrowheads carrying `end_point`, `is_filled`, and `identifier`). Effect archives add `TSD.ShadowArchive` (`DropShadowArchive`, `ContactShadowArchive`, and `CurvedShadowArchive` with `angle`, `offset`, `radius`, `opacity`, `color`, and `enabled`) and `ReflectionArchive` (vertical mirror fade controlled by `transparency`).

## Images, masking, wrapping, and connectors

`TSD.ImageArchive` links to media bytes in `Data/` through `TSP.DataReference` (`data`, `original_data`, `thumbnail_data`) and records both `natural_size` and `original_size`. An optional `MaskArchive` clips the image using a vector crop path in local coordinates, while `ImageAdjustmentsArchive` supplies `exposure`, `saturation`, `contrast`, and `tint`.

For floating objects in Pages and Keynote, `TSD.ExteriorTextWrapArchive` controls text flow using `is_html_wrap`, `type` (`none`, `around`, `above-and-below`, `inline`), `direction` (`left`, `right`, `both`, `largest`), `fit_type` (`bounding-box`, `alpha-contour`), `margin`, and `alpha_threshold`. `TSD.ConnectionLineArchive` subclasses `ShapeArchive` and adds `connected_from` and `connected_to` `TSP.Reference` pointers so connector lines track attached sibling drawables.

## Stylesheets, themes, and shared annotations

`TSS.StylesheetArchive` (commonly stored in `Index/DocumentStylesheet.iwa`) holds `StyleArchive` records with `name`, `style_identifier`, `parent` `TSP.Reference`, `is_variation`, and a sparse `TSS.PropertyMap`. Child and variation styles inherit unset attributes up the `parent` chain toward presets in `TSS.ThemeArchive`, which organizes `ShapeStyle`, `MediaStyle`, `TableStyle`, `ChartStyle`, `ParagraphStyle`, `CharacterStyle`, and `ListStyle` families for document stylesheets and slide/page masters.

Because `TSS.PropertyMap` encodes only explicit overrides (numeric, float, boolean, color, enum, or object entries), readers must distinguish an absent key (inherit from `parent`) from an explicit null/reset marker (clear inheritance back to the property default). An explicit numeric `0.0` on a child (`f7` `first_line_indent`, `f11` `left_indent`, `f19` `right_indent`, `f20` `space_after`, or `f21` `space_before`) **must** override a non-zero parent (for example Default `f21=8.0` replaced by `0.0`) rather than being skipped as falsy. An empty 0-byte submessage (such as empty `f13` `line_spacing`) preserves parent inheritance. Across all three apps, comment author names and colors reside in `Index/AnnotationAuthorStorage.iwa` as `TSK.AnnotationAuthorArchive` records referenced by text, cell, and slide comments.

## Viewer checklist

- Use 72-DPI top-left Y-down point coordinates for all `TSD` placement, strokes, and wrap margins.
- Resolve `TSS` parent style chains to `TSS.ThemeArchive` presets before painting, honoring explicit null/reset markers in `PropertyMap`.
- Compose `GroupArchive` and child `GeometryArchive` transforms (translation, size, rotation angle, and flip bits) recursively.
- Clip `ImageArchive` output to `MaskArchive` in local coordinates when present and apply `ImageAdjustmentsArchive`.
- Expose `DrawableArchive.accessibility_description` as alternative text in accessible views and exports.
