---
id: "dml/shapes-transforms"
title: "DrawingML 2D transforms, group coordinates, preset geometry, and slide tables"
format: "OOXML PresentationML / DrawingML"
elements: ["a:xfrm","p:grpSp","p:grpSpPr","a:prstGeom","a:avLst","a:custGeom","a:path","a:txBody","a:bodyPr","a:effectLst","p:cNvPr","a:spLocks","a:cxnSpLocks","p:graphicFrame","a:tbl"]
facts: ["dml.xfrm.angleUnits","dml.xfrm.flipFlags","dml.group.coordSpace","dml.presetGeom.adjusts","dml.slideTable","dml.presetGeom.catalogAndGuides","dml.custGeom.paths","dml.bodyPr.layoutAndColumns","dml.effectLst.primitives","dml.group.nestedComposition","dml.nvPr.visibilityAndLocks","dml.textRun.gradFillAndOutline","dml.shapesTransforms.viewer"]
tests: ["corpus/pptx/p03-shapes-group-table.pptx"]
written_from: "facts only (no spec text in writer context)"
---

# DrawingML transforms, groups, and slide tables

**What a viewer does with it:** normalize `@rot` modulo `21600000` after applying boolean `flipH`/`flipV` reflections, project nested `p:grpSp` children inside-out through `(off, ext, chOff, chExt)`, resolve `a:prstGeom` / `a:custGeom` paths and `a:effectLst`, skip `p:cNvPr/@hidden`, and extract `p:graphicFrame//a:tbl` tables.

## Rotation, flips, and nested groups (`a:xfrm`, `p:grpSpPr`)

`a:xfrm/@rot` expresses clockwise rotation around the shape center (`60000` units per degree; `21600000` = full turn) applied after `@flipH` and `@flipV`. Those boolean reflection flags compose via XOR involution so two successive flips restore the original axis orientation.

Grouped shapes (`p:grpSp`, `wpg:grpSp`, `xdr:grpSp`) map child coordinates `(c - chOff) * (ext / chExt) + off` into parent frame space; guard `chExt == 0` by falling back to 1:1 unscaled offset. Nested `p:grpSpPr/a:xfrm` transforms compose inside-out (scaling into parent space, then applying the group's `flipH`/`flipV` and `@rot` around its outer center `off + ext / 2`). Non-uniform ancestor scaling (`ext.cx/chExt.cx != ext.cy/chExt.cy`) paired with child `@rot` induces affine shear on child geometry while `a:ln/@w` stroke widths stay in unscaled EMUs.

## Preset & custom geometry, text bodies, effects, and tables

- **`a:prstGeom`:** `@prst` picks among 187 `ST_ShapeType` presets (`rect`, `roundRect`, `ellipse`, `triangle`, `rtTriangle`, `diamond`, `parallelogram`, `trapezoid`, `pentagon`, `hexagon`, `star5`, `rightArrow`, `stripedRightArrow`, `leftRightArrow`, `smileyFace`, `wedgeRoundRectCallout`, `flowChartProcess`, etc.), tuned by `a:avLst/a:gd` (`@name` `adj`/`adj1`..., `@fmla="val <int>"` in `1/100000`ths of extent or `1/60000` deg for angles; empty `a:avLst` uses preset defaults).
- **`a:custGeom`:** `a:pathLst/a:path` executes `a:moveTo`, `a:lnTo`, `a:cubicBezTo` (3 `a:pt`), `a:quadBezTo` (2 `a:pt`), `a:arcTo` (`@wR`, `@hR`, `@stAng`, `@swAng` in `1/60000` deg), and `a:close`, scaled by `(ext.cx / @w, ext.cy / @h)` when `@w`/`@h` are positive or interpreted directly in EMUs when omitted (`@fill` in `norm`/`none`/`lighten`/`lightenLess`/`darken`/`darkenLess`, plus `@stroke`).
- **Text body & run fills (`a:txBody/a:bodyPr`, `a:rPr`):** default insets are `lIns`/`rIns = 91440` EMU and `tIns`/`bIns = 45720` EMU; `@anchor` (`t`, `ctr`, `b`, `just`, `dist`), `@anchorCtr="1"` (horizontal block centering), `@vert` (`horz`, `vert`, `vert270`, `wordArtVert`, `eaVert`, `mongolianVert`, `wordArtVertRtl`), `@wrap` (`square`, `none`), and multi-column `@numCol` (`1..16`, default `1`) + `@spcCol` (EMU gap). Run-level `a:rPr` (`CT_TextCharacterProperties`) also supports `a:gradFill` (when `a:solidFill` is absent) and `a:ln` glyph outline strokes.
- **Effects & visibility (`a:effectLst`, `p:cNvPr`):** `a:outerShdw`, `a:innerShdw`, `a:glow` (`@rad`), `a:softEdge` (`@rad`), and `a:reflection`; `p:nvSpPr/p:cNvPr` carries `@id`, `@name`, `@descr`, and `@hidden` (`"1"`/`"true"` suppresses rendering), while `a:spLocks`/`a:cxnSpLocks` restrict UI edits and `cNvSpPr/@txBox="1"` flags text boxes.
- **Slide tables:** `p:graphicFrame/a:graphic/a:graphicData/a:tbl` holds grid widths `a:gridCol/@w` and cell paragraphs `a:tc/a:txBody/a:p`.

## Viewer checklist

- Apply `flipH`/`flipV` before `@rot` and normalize `@rot` modulo `21600000`.
- Guard `chExt == 0` and compose nested `p:grpSp` transforms inside-out.
- Honor `p:cNvPr/@hidden` and evaluate `a:prstGeom` / `a:custGeom`, `a:bodyPr`, `a:effectLst`, and `p:graphicFrame//a:tbl`.
