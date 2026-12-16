---
id: "vml/shapes-drawings"
title: "VML shapes, paths, fills, and host drawings"
format: "OOXML VML (ECMA-376 Part 4)"
elements: ["v:shape","v:shapetype","v:group","v:path","v:fill","v:stroke","v:imagedata","v:textbox","w10:wrap","x:ClientData"]
facts: ["vml.root.namespacesAndHosts","vml.shape.coordSpace","vml.shape.flipAndRotation","vml.shape.typeAndShapetypeRef","vml.path.commands","vml.formulas.adjustHandles","vml.fill.typesAndOpacity","vml.stroke.weightDashArrows","vml.shadow.andExtrusion","vml.imagedata.relAndCrop","vml.textpath.watermarks","vml.textbox.insetAndFit","vml.wrap.w10WrapAndAnchors","vml.excel.clientDataNotes","vml.viewer.checklist"]
tests: ["corpus/docx/alloy-vml-dangling-img.docx"]
written_from: "facts only (no spec text in writer context)"
---

# VML shapes, paths, fills, and host drawings

**What a viewer does with it:** place `v:shape` / `v:group` boxes from CSS-like `style` plus `coordorigin`/`coordsize`, instantiate `v:shapetype` templates, evaluate `@adj` formulas into `v:path/@v`, paint fill/stroke/shadow, resolve `v:imagedata` relationships, and honor Word `w10:wrap` or Excel `x:ClientData` note anchors.

## Hosts, coordinate space, and shape templates

VML uses four prefixes: `v:` (shapes, paths, fill, stroke), `o:` (Office extras such as preset ids, relationship aliases, and extrusion), `w10:` (Word wrap and page anchors), and `x:` (Excel object metadata). Word hosts drawings in `w:pict`; Markup Compatibility often keeps that markup in `mc:Fallback` when a DrawingML `mc:Choice` is skipped; Excel stores comment balloons in `xl/drawings/vmlDrawingN.vml`.

`v:shape`, `v:shapetype`, and `v:group` share a local grid. Omitted `coordorigin` is `"0,0"` and omitted `coordsize` is `"1000,1000"`. The `style` string is CSS-like (`position:absolute`, `left`, `top`, `width`, `height`, `margin-left`, `margin-top`, `z-index`, `rotation`, `flip`). Path units map through that grid onto the style rectangle.

`style` `flip` tokens `x`, `y`, and `xy` mirror on the vertical axis, the horizontal axis, or both. `rotation` is clockwise degrees about the shape center; apply flip before rotation.

`v:shape/@type` is a fragment such as `#_x0000_t75` pointing at `v:shapetype/@id`. The template’s `o:spt` is the Office preset integer (`75` is the picture-frame template).

## Paths and adjust formulas

`v:path/@v` is a letter command stream. Absolute letters: `m` move, `l` line, `c` cubic (two controls + end), `ae`/`al` ellipse arcs by angles, `at` bounding-box arc-to, `wa`/`wr` clockwise bounding-box arcs, `qx`/`qy` axis-aligned quadratics, `qb` quadratic with an explicit control. Relative letters `t`, `r`, and `v` add deltas from the current pen. Flags: `x` close, `e` end, `nf` skip fill, `ns` skip stroke.

`v:shape/@adj` is a comma list of adjust numbers, named `#0..#N` inside `v:formulas/v:f/@eqn`. `@N` reads an earlier formula result. Operators: `val`, `sum`, `prod`, `mid`, `abs`, `min`, `max`, `if`, `mod`, `atan2`, `sin`, `cos`, `sqrt`, `sumangle`. `v:handles/v:h` bind on-canvas grips to those adj slots.

## Fill, stroke, shadow, and images

`v:fill/@type` is `solid`, `gradient`, `gradientRadial`, `tile`, `frame`, or `pattern`, with `@color` / `@color2`. Opacity is a unit interval, a percent, or 16.16 fixed-point with an `f` suffix (`65536f` = opaque). Gradients also take `@angle` and `@method`.

`v:stroke/@weight` defaults to `0.75pt`. Also read `@color`, `@dashstyle`, `@endcap`, `@joinstyle`, `@startarrow`, `@endarrow`, and `@linestyle`.

`v:shadow` uses `@on`, `@type`, `@color`, `@offset`, and `@opacity`. Office `o:extrusion` can add a 3-D extrusion (`on`, `type`, viewpoint, depth) beside that 2-D shadow.

`v:imagedata` points at a part via `@r:id` or `@o:relid`. `croptop`, `cropbottom`, `cropleft`, and `cropright` trim in `[0..1]`, `%`, or `f` `1/65536` units. `gain`, `blacklevel`, `grayscale`, and `bilevel` adjust the raster.

## Text, wrap, and Excel notes

`v:textpath` holds `@string`, `@fitpath`, `@fitshape`, `@trim`, and a font/size `@style`. Word header watermarks and legacy WordArt stretch that string along the path.

`v:textbox/@inset` defaults to `0.1in,0.05in,0.1in,0.05in` (left, top, right, bottom). `style="mso-fit-shape-to-text:t"` grows the box to the text. Word nests block markup in `w:txbxContent`.

`w10:wrap/@type` is `none`, `topAndBottom`, `square`, `tight`, or `through`. `@side` picks wrap edges. `@anchorx` and `@anchory` are `margin`, `page`, or `text`.

Excel comment balloons use `x:ClientData/@ObjectType="Note"` with an 8-tuple `x:Anchor` (`colL`, `dxL`, `rowT`, `dyT`, `colR`, `dxR`, `rowB`, `dyB`), plus 0-based `x:Row` / `x:Column` and `x:Visible`.

## Viewer checklist

- Map `coordorigin`/`coordsize` into the `style` box; apply `flip` tokens before clockwise `rotation`.
- Resolve `v:shape/@type` against `v:shapetype/@id`, then evaluate `@adj` and `v:f/@eqn` into `v:path/@v`.
- Paint fill, stroke, and shadow; resolve `v:imagedata` relationships and crop; honor `w10:wrap` or Excel `Note` anchors.
