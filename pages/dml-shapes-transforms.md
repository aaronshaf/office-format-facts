---
id: "dml/shapes-transforms"
title: "DrawingML 2D transforms, group coordinates, preset geometry, and slide tables"
format: "OOXML PresentationML / DrawingML"
elements: ["a:xfrm","p:grpSp","p:grpSpPr","a:prstGeom","a:avLst","a:custGeom","a:path","a:txBody","a:bodyPr","a:effectLst","p:cNvPr","a:spLocks","a:cxnSpLocks","p:graphicFrame","a:tbl"]
facts: ["dml.xfrm.angleUnits","dml.xfrm.flipFlags","dml.group.coordSpace","dml.presetGeom.adjusts","dml.slideTable","dml.presetGeom.catalogAndGuides","dml.custGeom.paths","dml.bodyPr.layoutAndColumns","dml.effectLst.primitives","dml.group.nestedComposition","dml.nvPr.visibilityAndLocks","dml.shapesTransforms.viewer"]
tests: ["corpus/pptx/p03-shapes-group-table.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# DrawingML transforms, groups, and slide tables

**What a viewer does with it:** normalize `@rot` modulo `21600000`, apply boolean `flipH`/`flipV` reflections, project nested `p:grpSp` children inside-out through `(off, ext, chOff, chExt)`, resolve `a:prstGeom` / `a:custGeom` paths and `a:effectLst` effects, skip `p:cNvPr/@hidden="1"` items, and render `p:graphicFrame//a:tbl` slide tables.

## Rotation, flips, and nested groups (`a:xfrm`, `p:grpSpPr`)

`a:xfrm/@rot` expresses clockwise rotation in `1/60000` degree increments (`21600000` units = full turn). `@flipH` and `@flipV` mirror local bounds around the shape center via involutive XOR flips. Grouped shapes define an inner child coordinate frame (`a:chOff`, `a:chExt`) scaled into outer parent frame bounds (`a:off`, `a:ext`); zero `chExt` must safely fall back to unscaled translation. Nested `p:grpSpPr` transforms compose inside-out (scaling into parent space, then applying that group's flip and `@rot`), where anisotropic scaling plus child rotation produces affine shear.

## Preset & custom geometry, text bodies, effects, and locks

- `a:prstGeom/@prst` selects from 187 `ST_ShapeType` presets tuned by `a:avLst/a:gd` guides; `a:custGeom/a:pathLst/a:path` runs `moveTo`, `lnTo`, `cubicBezTo`, `quadBezTo`, `arcTo`, and `close` commands scaled from `(@w, @h)`.
- `a:txBody/a:bodyPr` sets text insets (`91440` EMU L/R, `45720` EMU T/B defaults), `@anchor`, `@vert`, `@wrap` (`square`/`none`), and multi-column `@numCol`/`@spcCol`.
- `a:effectLst` supplies `a:outerShdw`, `a:innerShdw`, `a:glow`, `a:softEdge`, and `a:reflection`.
- `p:nvSpPr/p:cNvPr` exposes `id`, `name`, `descr`, and `hidden` visibility; `a:spLocks` / `a:cxnSpLocks` govern edit locks. Tables on slides appear inside `p:graphicFrame/a:graphic/a:graphicData/a:tbl`.

## Viewer checklist

- Normalize `@rot` modulo `21600000` into `[0, 21600000)`.
- Guard zero `chExt` and compose nested group transforms inside-out.
- Respect `p:cNvPr/@hidden` and evaluate `a:prstGeom` / `a:custGeom`, `a:bodyPr`, and `a:effectLst`.
- Extract `p:graphicFrame//a:tbl` paragraphs alongside `p:sp` boxes.
