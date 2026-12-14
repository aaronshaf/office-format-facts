---
id: "dml/shapes-transforms"
title: "DrawingML 2D transforms, group coordinates, preset geometry, and slide tables"
format: "OOXML PresentationML / DrawingML"
elements: ["a:xfrm","p:grpSp","a:prstGeom","p:graphicFrame","a:tbl"]
facts: ["dml.xfrm.angleUnits","dml.xfrm.flipFlags","dml.group.coordSpace","dml.presetGeom.adjusts","dml.slideTable","dml.shapesTransforms.viewer"]
tests: ["corpus/pptx/p03-shapes-group-table.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# DrawingML transforms, groups, and slide tables

**What a viewer does with it:** normalize `@rot` modulo `21600000`, apply boolean `flipH`/`flipV` reflections, project `p:grpSp` children through `(off, ext, chOff, chExt)`, and render `p:graphicFrame//a:tbl` slide tables.

## Rotation and flips (`a:xfrm`)

`a:xfrm/@rot` expresses clockwise rotation in `1/60000` degree increments (`21600000` units = full turn). `@flipH` and `@flipV` mirror local bounds around the shape center via involutive XOR flips.

## Groups (`p:grpSp`) and slide tables (`a:tbl`)

Grouped shapes define an inner child coordinate frame (`a:chOff`, `a:chExt`) scaled into outer parent frame bounds (`a:off`, `a:ext`); zero `chExt` must safely fall back to unscaled translation. Tables on slides appear inside `p:graphicFrame/a:graphic/a:graphicData/a:tbl`.

## Viewer checklist

- Normalize `@rot` modulo `21600000` into `[0, 21600000)`.
- Guard zero `chExt` when evaluating nested group transforms.
- Extract `p:graphicFrame//a:tbl` paragraphs alongside `p:sp` boxes.
