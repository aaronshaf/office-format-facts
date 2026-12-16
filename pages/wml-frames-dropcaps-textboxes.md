---
id: "wml/frames-dropcaps-textboxes"
title: "Paragraph frames, drop caps, and text boxes"
format: "docx"
elements: ["w:framePr","w:txbxContent","v:textbox","wps:wsp","wps:txbx","wps:linkedTxbx","wps:bodyPr","wp:anchor","mc:AlternateContent"]
facts: ["wml.frame.framePrParagraphFrames","wml.frame.framePrSizing","wml.frame.framePrAnchors","wml.frame.dropCap","wml.frame.txbxContentHosts","wml.frame.wspAndAlternateContent","wml.frame.wpsWspShape","wml.frame.linkedTextboxes","wml.frame.bodyPrInsets","wml.frame.vmlTextboxInsets","wml.frame.txbxContentRestrictions","wml.frame.anchorZOrder","wml.frame.dropCapCoupling","wml.frame.viewerChecklist"]
tests: ["corpus/docx/t15-paragraph-indents-spacing.docx"]
written_from: "facts only (no spec text in writer context)"
---

# Paragraph frames, drop caps, and text boxes

**What a viewer does with it:** merge legacy `w:framePr` paragraphs into floating frames, render drop caps from framed paragraphs, and lay out `w:txbxContent` whether hosted in VML or DrawingML shapes—including linked overflow chains and z-order.

## Legacy `w:framePr` frames

On `w:pPr`, `w:framePr` defines floating paragraph frames. Consecutive paragraphs with identical `w:framePr` merge into one box.

Sizing uses `@w:w`, `@w:h`, `@w:hRule` (`auto`, `atLeast`, `exact`), and `@w:wrap` (`around`, `auto`, `none`, `notBeside`, `through`, `tight`). Anchors `@w:hAnchor` and `@w:vAnchor` (`margin`, `page`, `text`) pair with `@w:x`/`@w:y` offsets or `@w:xAlign`/`@w:yAlign`, plus `@w:hSpace`, `@w:vSpace`, and optional `@w:anchorLock`.

Drop caps: `@w:dropCap` `none`, `drop`, or `margin`; `@w:lines` spans body line-heights (default 1). Enlarged `w:rPr/w:sz` on the framed runs supplies the glyph size—viewers must not rely on CSS `::first-letter` alone. Drop-cap frames stay coupled to the following host paragraph across breaks.

## Text box hosts

`w:txbxContent` holds block-level `w:p` and `w:tbl` inside either legacy `v:textbox` or DrawingML `wps:txbx` under `wps:wsp`. `mc:AlternateContent` pairs DrawingML Choice with VML Fallback—render one branch only.

Linked overflow: `wps:linkedTxbx/@id` matches across boxes; `@seq` is a **zero-based** fill order. `wps:bodyPr` sets text insets (`lIns`, `rIns`, `tIns`, `bIns` in EMUs), vertical `@anchor`, and autofit via `a:spAutoFit` or `a:noAutofit`. VML `v:textbox/@inset` pads text; `style` may include `mso-fit-shape-to-text:t` to grow with content.

Restrictions: footnotes inside text boxes do not flow to document footnote areas. Floating DrawingML uses `wp:anchor/@behindDoc` and `@relativeHeight` for stacking with body text.

## Viewer checklist

- Merge matching `w:framePr` paragraphs before measuring frames.
- Route all text-box stories through `w:txbxContent`.
- Fill linked `wps:txbx` chains in `seq` order.
- Apply shape insets before line breaking inside boxes.
- Composite anchors using `behindDoc` and `relativeHeight`.